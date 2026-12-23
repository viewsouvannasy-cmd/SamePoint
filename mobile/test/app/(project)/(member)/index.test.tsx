import React from "react";
import * as ReactNative from "react-native";
import { render, fireEvent } from "@testing-library/react-native";

import Members from "@/app/(project)/(members)/index";
import { useCurrentMember } from "@/context/useCurrentMember";
import {
  useGetProjectMembers,
  useSearchMembers,
} from "@/api/project/member/member";
import type {
  ProjectDetailAndCurrentMemberInfo,
  ProjectMembers,
} from "@/types/data";

// ─── Mocks ───────────────────────────────────────────────────────────────────

jest.mock("react-native-reanimated", () => {
  const { FlatList } =
    jest.requireActual<typeof import("react-native")>("react-native");
  return {
    __esModule: true,
    default: {
      FlatList: (props: React.ComponentProps<typeof FlatList>) => (
        <FlatList testID="members-flatlist" {...props} />
      ),
    },
  };
});

jest.mock("@/components/icon/Icon", () => {
  const { Text } =
    jest.requireActual<typeof import("react-native")>("react-native");
  return function MockIcon({ name }: { name: string }) {
    return <Text testID={`icon-${name}`}>{name}</Text>;
  };
});

jest.mock("@/components/app/project/member/MemberItem", () => {
  const { Text } =
    jest.requireActual<typeof import("react-native")>("react-native");
  return {
    MemberItem: ({ item }: { item: ProjectMembers }) => (
      <Text testID={`member-item-${item.m_id}`}>{item.user_name}</Text>
    ),
  };
});

jest.mock("@/components/load-state/SipnnerLoad", () => {
  const { View } =
    jest.requireActual<typeof import("react-native")>("react-native");
  return function MockSipnnerLoad({ color }: { color?: string }) {
    return <View testID="spinner-load" accessibilityLabel={color} />;
  };
});

jest.mock("@/context/useCurrentMember", () => ({
  useCurrentMember: jest.fn(),
}));

jest.mock("@/api/project/member/member", () => ({
  useGetProjectMembers: jest.fn(),
  useSearchMembers: jest.fn(),
}));

const mockedUseCurrentMember = jest.mocked(useCurrentMember);
const mockedUseGetProjectMembers = jest.mocked(useGetProjectMembers);
const mockedUseSearchMembers = jest.mocked(useSearchMembers);

const mockProjectMember: ProjectDetailAndCurrentMemberInfo = {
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

const mockMembers: ProjectMembers[] = [
  {
    m_id: 10,
    user_name: "Alice",
    avatar_seed: "seed-alice",
    profile_url: "https://example.com/alice.png",
    position: "Owner",
  },
  {
    m_id: 11,
    user_name: "Bob",
    avatar_seed: "seed-bob",
    profile_url: null,
    position: "Backend",
  },
];

// ─── Tests ────────────────────────────────────────────────────────────────────

describe("Members", () => {
  let mockRefetch: jest.Mock;
  let useColorSchemeSpy: jest.SpyInstance;

  beforeEach(() => {
    jest.clearAllMocks();
    mockRefetch = jest.fn();

    mockedUseCurrentMember.mockReturnValue({
      data: mockProjectMember,
    } as never);

    mockedUseGetProjectMembers.mockReturnValue({
      data: { ok: true, msg: "success", data: mockMembers },
      refetch: mockRefetch,
      isRefetching: false,
    } as never);

    mockedUseSearchMembers.mockReturnValue({
      data: { ok: true, msg: "success", data: [] },
      isLoading: false,
    } as never);

    useColorSchemeSpy = jest
      .spyOn(ReactNative, "useColorScheme")
      .mockReturnValue("light");
  });

  afterEach(() => {
    useColorSchemeSpy.mockRestore();
  });

  it("renders search bar, member count, and all project members when search is empty", async () => {
    const { getByPlaceholderText, getByText, getByTestId, queryByTestId } =
      await render(<Members />);

    expect(mockedUseGetProjectMembers).toHaveBeenCalledWith(25);
    expect(mockedUseSearchMembers).toHaveBeenCalledWith(25, "");
    expect(getByTestId("icon-search")).toBeTruthy();
    expect(getByPlaceholderText("Search by username or role")).toBeTruthy();
    expect(getByText("2 MEMBERS")).toBeTruthy();
    expect(getByTestId("member-item-10")).toBeTruthy();
    expect(getByTestId("member-item-11")).toBeTruthy();
    expect(queryByTestId("spinner-load")).toBeNull();
  });

  it("passes undefined to hooks when currentMember is null", async () => {
    mockedUseCurrentMember.mockReturnValue({
      data: null,
    } as never);
    mockedUseGetProjectMembers.mockReturnValue({
      data: undefined,
      refetch: mockRefetch,
      isRefetching: false,
    } as never);

    const { queryByTestId } = await render(<Members />);

    expect(mockedUseGetProjectMembers).toHaveBeenCalledWith(undefined);
    expect(mockedUseSearchMembers).toHaveBeenCalledWith(undefined, "");
    expect(queryByTestId("member-item-10")).toBeNull();
  });

  it("renders search results when inputSearch is non-empty and searchData has matches", async () => {
    mockedUseSearchMembers.mockReturnValue({
      data: { ok: true, msg: "success", data: [mockMembers[1]] },
      isLoading: false,
    } as never);

    const { getByPlaceholderText, getByTestId, queryByTestId } = await render(
      <Members />,
    );

    await fireEvent.changeText(
      getByPlaceholderText("Search by username or role"),
      "bob",
    );

    expect(mockedUseSearchMembers).toHaveBeenLastCalledWith(25, "bob");
    expect(queryByTestId("member-item-10")).toBeNull();
    expect(getByTestId("member-item-11")).toBeTruthy();
  });

  it("renders 'No member found' when search returns empty array", async () => {
    mockedUseSearchMembers.mockReturnValue({
      data: { ok: true, msg: "success", data: [] },
      isLoading: false,
    } as never);

    const { getByPlaceholderText, getByText, queryByTestId } = await render(
      <Members />,
    );

    await fireEvent.changeText(
      getByPlaceholderText("Search by username or role"),
      "zzz",
    );

    expect(getByText("No member found")).toBeTruthy();
    expect(queryByTestId("member-item-10")).toBeNull();
  });

  it("renders SipnnerLoad while search is loading in light and dark modes", async () => {
    mockedUseSearchMembers.mockReturnValue({
      data: undefined,
      isLoading: true,
    } as never);

    const { getByTestId, queryByTestId } = await render(<Members />);

    expect(getByTestId("spinner-load").props.accessibilityLabel).toBe(
      "#000000",
    );
    expect(queryByTestId("member-item-10")).toBeNull();
  });

  it("uses white spinner and RefreshControl tintColor in dark mode", async () => {
    useColorSchemeSpy.mockReturnValue("dark");
    mockedUseSearchMembers.mockReturnValue({
      data: undefined,
      isLoading: true,
    } as never);

    const { getByTestId } = await render(<Members />);

    expect(getByTestId("spinner-load").props.accessibilityLabel).toBe(
      "#ffffff",
    );
  });

  it("calls refetch when pull-to-refresh is triggered and reflects dark tintColor", async () => {
    useColorSchemeSpy.mockReturnValue("dark");
    mockedUseGetProjectMembers.mockReturnValue({
      data: { ok: true, msg: "success", data: mockMembers },
      refetch: mockRefetch,
      isRefetching: true,
    } as never);

    const { getByTestId } = await render(<Members />);
    const refreshControl = getByTestId("members-flatlist").props.refreshControl;

    expect(refreshControl.props.refreshing).toBe(true);
    expect(refreshControl.props.tintColor).toBe("#fff");

    refreshControl.props.onRefresh();
    expect(mockRefetch).toHaveBeenCalledTimes(1);
  });
});
