import React from "react";
import * as ReactNative from "react-native";
import { render, fireEvent, act } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";
import dayjs from "dayjs";

import Member from "@/app/(project)/(members)/[m_id]";
import { useCurrentMember } from "@/context/useCurrentMember";
import {
  useChangeMemberPosition,
  useDeleteMember,
  useGetMemberDetail,
} from "@/api/project/member/member";
import type {
  MemberDetail,
  ProjectDetailAndCurrentMemberInfo,
} from "@/types/data";

// ─── Mocks ───────────────────────────────────────────────────────────────────

const mockBack = jest.fn();

jest.mock("expo-router", () => ({
  useRouter: () => ({
    back: mockBack,
  }),
  useLocalSearchParams: jest.fn(),
}));

jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 16, left: 0, right: 0 }),
}));

jest.mock("@/components/avatar/UserProfile", () => {
  const { View } =
    jest.requireActual<typeof import("react-native")>("react-native");
  return {
    UserProfile: ({
      avatar_seed,
      url,
    }: {
      avatar_seed: string;
      url?: string | null;
    }) => (
      <View
        testID="user-profile"
        accessibilityLabel={JSON.stringify({ avatar_seed, url })}
      />
    ),
  };
});

jest.mock("@/components/icon/Icon", () => {
  const { Text } =
    jest.requireActual<typeof import("react-native")>("react-native");
  return function MockIcon({ name, color }: { name: string; color?: string }) {
    return (
      <Text testID={`icon-${name}`} accessibilityLabel={color}>
        {name}
      </Text>
    );
  };
});

jest.mock("@/components/load-state/SipnnerLoad", () => {
  const { View } =
    jest.requireActual<typeof import("react-native")>("react-native");
  return function MockSipnnerLoad({ color }: { color?: string }) {
    return <View testID="spinner-load" accessibilityLabel={color} />;
  };
});

jest.mock("@/components/load-state/LoadingDots", () => {
  const { View } =
    jest.requireActual<typeof import("react-native")>("react-native");
  return function MockLoadingDots({ color }: { color?: string }) {
    return <View testID="loading-dots" accessibilityLabel={color} />;
  };
});

jest.mock("@/context/useCurrentMember", () => ({
  useCurrentMember: jest.fn(),
}));

jest.mock("@/api/project/member/member", () => ({
  useGetMemberDetail: jest.fn(),
  useChangeMemberPosition: jest.fn(),
  useDeleteMember: jest.fn(),
}));

const mockedUseLocalSearchParams = jest.mocked(useLocalSearchParams);
const mockedUseCurrentMember = jest.mocked(useCurrentMember);
const mockedUseGetMemberDetail = jest.mocked(useGetMemberDetail);
const mockedUseChangeMemberPosition = jest.mocked(useChangeMemberPosition);
const mockedUseDeleteMember = jest.mocked(useDeleteMember);

const mockOwnerMember: ProjectDetailAndCurrentMemberInfo = {
  member: {
    m_id: 10,
    user_name: "Alice",
    avatar_seed: "seed-alice",
    profile_url: null,
    is_owner: true,
    is_archive_project: false,
    is_pin: false,
    position: "Owner",
  },
  project: {
    p_id: 25,
    project_name: "SamePoint",
    describe: "Team collaboration",
    member_seeds: [],
  },
};

const mockTargetMember: MemberDetail = {
  m_id: 11,
  user_name: "Bob",
  avatar_seed: "seed-bob",
  profile_url: "https://example.com/bob.png",
  position: "Backend Developer",
  create_at: new Date("2026-01-15T10:00:00.000Z"),
};

// ─── Tests ────────────────────────────────────────────────────────────────────

describe("Member", () => {
  let mockChangePositionMutate: jest.Mock;
  let mockDeleteMemberMutate: jest.Mock;
  let useColorSchemeSpy: jest.SpyInstance;

  beforeEach(() => {
    jest.clearAllMocks();
    mockChangePositionMutate = jest.fn();
    mockDeleteMemberMutate = jest.fn();

    mockedUseLocalSearchParams.mockReturnValue({ m_id: "11" });
    mockedUseCurrentMember.mockReturnValue({
      data: mockOwnerMember,
    } as never);
    mockedUseGetMemberDetail.mockReturnValue({
      data: {
        ok: true,
        msg: "success",
        data: [mockTargetMember],
      },
    } as never);
    mockedUseChangeMemberPosition.mockReturnValue({
      mutate: mockChangePositionMutate,
      isPending: false,
    } as never);
    mockedUseDeleteMember.mockReturnValue({
      mutate: mockDeleteMemberMutate,
      isPending: false,
    } as never);

    useColorSchemeSpy = jest
      .spyOn(ReactNative, "useColorScheme")
      .mockReturnValue("light");
  });

  afterEach(() => {
    useColorSchemeSpy.mockRestore();
  });

  it("renders member details, editable role input, compose icon, and Remove member button for project owner", async () => {
    const { getByText, getByTestId, getByDisplayValue, queryByText } =
      await render(<Member />);

    expect(mockedUseGetMemberDetail).toHaveBeenCalledWith(25, 11);
    expect(getByTestId("user-profile").props.accessibilityLabel).toBe(
      JSON.stringify({
        avatar_seed: "seed-bob",
        url: "https://example.com/bob.png",
      }),
    );
    expect(getByText("Bob")).toBeTruthy();
    expect(getByText("Backend Developer")).toBeTruthy();
    expect(getByText("Joined")).toBeTruthy();
    expect(
      getByText(dayjs(mockTargetMember.create_at).format("MMM D, YYYY")),
    ).toBeTruthy();

    const roleInput = getByDisplayValue("Backend Developer");
    expect(roleInput.props.readOnly).toBe(false);
    expect(getByTestId("icon-compose")).toBeTruthy();
    expect(queryByText("save")).toBeNull();
    expect(getByText("Remove member")).toBeTruthy();
  });

  it("does not render UserProfile when memberData is undefined", async () => {
    mockedUseGetMemberDetail.mockReturnValue({
      data: undefined,
    } as never);

    const { queryByTestId, getByDisplayValue } = await render(<Member />);

    expect(queryByTestId("user-profile")).toBeNull();
    expect(getByDisplayValue("")).toBeTruthy();
  });

  it("renders read-only role input and hides edit/remove actions when current user is not owner", async () => {
    mockedUseCurrentMember.mockReturnValue({
      data: {
        ...mockOwnerMember,
        member: { ...mockOwnerMember.member, is_owner: false },
      },
    } as never);

    const { getByDisplayValue, queryByTestId, queryByText } = await render(
      <Member />,
    );

    expect(getByDisplayValue("Backend Developer").props.readOnly).toBe(true);
    expect(queryByTestId("icon-compose")).toBeNull();
    expect(queryByText("save")).toBeNull();
    expect(queryByText("Remove member")).toBeNull();
  });

  it("hides Remove member button when owner views their own member detail", async () => {
    mockedUseLocalSearchParams.mockReturnValue({ m_id: "10" });
    mockedUseGetMemberDetail.mockReturnValue({
      data: {
        ok: true,
        msg: "success",
        data: [{ ...mockTargetMember, m_id: 10, user_name: "Alice" }],
      },
    } as never);

    const { getByTestId, queryByText } = await render(<Member />);

    expect(getByTestId("icon-compose")).toBeTruthy();
    expect(queryByText("Remove member")).toBeNull();
  });

  it("updates role input, toggles focus border, and calls change position mutate when save is pressed", async () => {
    const { getByDisplayValue, getByText, queryByTestId } = await render(
      <Member />,
    );

    const roleInput = getByDisplayValue("Backend Developer");

    await fireEvent(roleInput, "focus");
    expect(roleInput.props.className).toContain("border-blue-500");

    await fireEvent.changeText(roleInput, "Tech Lead");
    expect(queryByTestId("icon-compose")).toBeNull();
    expect(getByText("save")).toBeTruthy();

    await fireEvent.press(getByText("save"));

    expect(roleInput.props.className).toContain("border-transparent");
    expect(mockChangePositionMutate).toHaveBeenCalledTimes(1);
    expect(mockChangePositionMutate).toHaveBeenCalledWith({
      p_id: 25,
      m_id: 11,
      new_position: "Tech Lead",
    });

    await fireEvent(roleInput, "focus");
    await fireEvent(roleInput, "blur");
    expect(roleInput.props.className).toContain("border-transparent");
  });

  it("does not call change position mutate when role input is cleared to empty", async () => {
    const { getByDisplayValue, getByText } = await render(<Member />);

    const roleInput = getByDisplayValue("Backend Developer");
    await fireEvent.changeText(roleInput, "");
    await fireEvent.press(getByText("save"));

    expect(mockChangePositionMutate).not.toHaveBeenCalled();
  });

  it("calls deleteMember and navigates back on onSuccess", async () => {
    const { getByText } = await render(<Member />);

    await fireEvent.press(getByText("Remove member"));

    expect(mockDeleteMemberMutate).toHaveBeenCalledTimes(1);
    expect(mockDeleteMemberMutate).toHaveBeenCalledWith(
      {
        p_id: 25,
        m_id: 11,
      },
      expect.objectContaining({
        onSuccess: expect.any(Function),
      }),
    );

    const { onSuccess } = mockDeleteMemberMutate.mock.calls[0][1];
    await act(async () => {
      onSuccess();
    });

    expect(mockBack).toHaveBeenCalledTimes(1);
  });

  it("renders SipnnerLoad and LoadingDots when mutations are pending and applies dark mode colors", async () => {
    useColorSchemeSpy.mockReturnValue("dark");
    mockedUseChangeMemberPosition.mockReturnValue({
      mutate: mockChangePositionMutate,
      isPending: true,
    } as never);
    mockedUseDeleteMember.mockReturnValue({
      mutate: mockDeleteMemberMutate,
      isPending: true,
    } as never);

    const { getByTestId, queryByText, queryByTestId } = await render(
      <Member />,
    );

    expect(queryByTestId("icon-compose")).toBeNull();
    expect(getByTestId("spinner-load").props.accessibilityLabel).toBe(
      "#ffffff",
    );

    const dots = getByTestId("loading-dots");
    expect(dots.props.accessibilityLabel).toBe("#a72d27");
    expect(queryByText("Remove member")).toBeNull();

    await fireEvent.press(dots);
    expect(mockDeleteMemberMutate).not.toHaveBeenCalled();
  });
});
