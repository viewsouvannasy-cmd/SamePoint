import React from "react";
import * as ReactNative from "react-native";
import { render, fireEvent } from "@testing-library/react-native";

import Invites from "@/app/(project)/invites";
import { useCurrentMember } from "@/context/useCurrentMember";
import {
  useGetProjectInvitation,
  useCancelProjectInvitation,
} from "@/api/project/project";
import { formatInviteTime } from "@/utils/calculate";
import type {
  ProjectDetailAndCurrentMemberInfo,
  ProjectInvitation,
} from "@/types/data";

// ─── Mocks ───────────────────────────────────────────────────────────────────

jest.mock("react-native-reanimated", () => {
  const { FlatList } =
    jest.requireActual<typeof import("react-native")>("react-native");
  return {
    __esModule: true,
    default: {
      FlatList,
    },
  };
});

jest.mock("@/components/avatar/UserProfile", () => {
  const { View } =
    jest.requireActual<typeof import("react-native")>("react-native");
  return {
    UserProfile: ({
      avatar_seed,
      url,
      size,
    }: {
      avatar_seed: string;
      url?: string | null;
      size?: number;
    }) => (
      <View
        testID="user-profile"
        accessibilityLabel={JSON.stringify({ avatar_seed, url, size })}
      />
    ),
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

jest.mock("@/api/project/project", () => ({
  useGetProjectInvitation: jest.fn(),
  useCancelProjectInvitation: jest.fn(),
}));

jest.mock("@/utils/calculate", () => ({
  formatInviteTime: jest.fn(),
}));

const mockedUseCurrentMember = jest.mocked(useCurrentMember);
const mockedUseGetProjectInvitation = jest.mocked(useGetProjectInvitation);
const mockedUseCancelProjectInvitation = jest.mocked(
  useCancelProjectInvitation,
);
const mockedFormatInviteTime = jest.mocked(formatInviteTime);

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

const makeInvitation = (
  overrides: Partial<ProjectInvitation> = {},
): ProjectInvitation => ({
  inbox_id: 101,
  to_user_name: "Bob",
  to_user_avatar_seed: "seed-bob",
  to_user_profile_url: "https://example.com/bob.png",
  position: "Backend Developer",
  status: "pending",
  create_at: new Date("2026-01-15T10:00:00.000Z"),
  ...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────────

describe("Invites", () => {
  let mockMutate: jest.Mock;
  let useColorSchemeSpy: jest.SpyInstance;

  beforeEach(() => {
    jest.clearAllMocks();
    mockMutate = jest.fn();

    mockedUseCurrentMember.mockReturnValue({
      data: mockProjectMember,
    } as never);

    mockedUseGetProjectInvitation.mockReturnValue({
      data: {
        ok: true,
        msg: "success",
        data: [],
      },
    } as never);

    mockedUseCancelProjectInvitation.mockReturnValue({
      mutate: mockMutate,
      isPending: false,
    } as never);

    mockedFormatInviteTime.mockReturnValue("2h ago");

    useColorSchemeSpy = jest
      .spyOn(ReactNative, "useColorScheme")
      .mockReturnValue("light");
  });

  afterEach(() => {
    useColorSchemeSpy.mockRestore();
  });

  it("passes undefined to useGetProjectInvitation and renders empty list when currentMember is null", async () => {
    mockedUseCurrentMember.mockReturnValue({
      data: null,
    } as never);
    mockedUseGetProjectInvitation.mockReturnValue({
      data: undefined,
    } as never);

    const { queryByTestId, queryByText } = await render(<Invites />);

    expect(mockedUseGetProjectInvitation).toHaveBeenCalledWith(undefined);
    expect(queryByTestId("user-profile")).toBeNull();
    expect(queryByText("Cancel invite")).toBeNull();
  });

  it("renders pending, declined, and accepted invitations with appropriate badges and action visibility", async () => {
    const invitations: ProjectInvitation[] = [
      makeInvitation({
        inbox_id: 1,
        to_user_name: "Bob",
        status: "pending",
      }),
      makeInvitation({
        inbox_id: 2,
        to_user_name: "Carol",
        to_user_avatar_seed: "seed-carol",
        to_user_profile_url: null,
        status: "declined",
      }),
      makeInvitation({
        inbox_id: 3,
        to_user_name: "Dave",
        to_user_avatar_seed: "seed-dave",
        to_user_profile_url: null,
        status: "accepted",
      }),
    ];

    mockedUseGetProjectInvitation.mockReturnValue({
      data: {
        ok: true,
        msg: "success",
        data: invitations,
      },
    } as never);

    const { getByText, getAllByText, getAllByTestId } = await render(
      <Invites />,
    );

    expect(mockedUseGetProjectInvitation).toHaveBeenCalledWith(25);
    expect(mockedFormatInviteTime).toHaveBeenCalledTimes(3);

    expect(getByText("Bob")).toBeTruthy();
    expect(getByText("Carol")).toBeTruthy();
    expect(getByText("Dave")).toBeTruthy();

    expect(getAllByText("pending")[0].props.className).toContain(
      "bg-background-warming text-foreground-warming",
    );
    expect(getAllByText("declined")[0].props.className).toContain(
      "bg-background-muted text-border-strong",
    );
    expect(getAllByText("accepted")[0].props.className).toContain(
      "bg-background-agree-muted text-foreground-agree",
    );

    const profiles = getAllByTestId("user-profile");
    expect(profiles).toHaveLength(3);
    expect(profiles[0].props.accessibilityLabel).toBe(
      JSON.stringify({
        avatar_seed: "seed-bob",
        url: "https://example.com/bob.png",
        size: 50,
      }),
    );

    // Only pending and declined show "Cancel invite"; accepted hides it
    expect(getAllByText("Cancel invite")).toHaveLength(2);
  });

  it("calls cancel invitation mutate with p_id and inbox_id when Cancel invite is pressed", async () => {
    mockedUseGetProjectInvitation.mockReturnValue({
      data: {
        ok: true,
        msg: "success",
        data: [makeInvitation({ inbox_id: 77, status: "pending" })],
      },
    } as never);

    const { getByText } = await render(<Invites />);

    await fireEvent.press(getByText("Cancel invite"));

    expect(mockMutate).toHaveBeenCalledTimes(1);
    expect(mockMutate).toHaveBeenCalledWith({
      p_id: 25,
      inbox_id: 77,
    });
  });

  it("does not call mutate when currentMember is null", async () => {
    mockedUseCurrentMember.mockReturnValue({
      data: null,
    } as never);
    mockedUseGetProjectInvitation.mockReturnValue({
      data: {
        ok: true,
        msg: "success",
        data: [makeInvitation({ inbox_id: 77, status: "pending" })],
      },
    } as never);

    const { getByText } = await render(<Invites />);

    await fireEvent.press(getByText("Cancel invite"));

    expect(mockMutate).not.toHaveBeenCalled();
  });

  it("renders LoadingDots and disables Cancel invite button when mutation is pending in light mode", async () => {
    mockedUseGetProjectInvitation.mockReturnValue({
      data: {
        ok: true,
        msg: "success",
        data: [makeInvitation({ inbox_id: 77, status: "pending" })],
      },
    } as never);
    mockedUseCancelProjectInvitation.mockReturnValue({
      mutate: mockMutate,
      isPending: true,
    } as never);

    const { getByTestId, queryByText } = await render(<Invites />);

    const dots = getByTestId("loading-dots");
    expect(dots).toBeTruthy();
    expect(dots.props.accessibilityLabel).toBe("#000");
    expect(queryByText("Cancel invite")).toBeNull();

    await fireEvent.press(dots);
    expect(mockMutate).not.toHaveBeenCalled();
  });

  it("uses white LoadingDots color when colorScheme is dark", async () => {
    useColorSchemeSpy.mockReturnValue("dark");
    mockedUseGetProjectInvitation.mockReturnValue({
      data: {
        ok: true,
        msg: "success",
        data: [makeInvitation({ inbox_id: 77, status: "pending" })],
      },
    } as never);
    mockedUseCancelProjectInvitation.mockReturnValue({
      mutate: mockMutate,
      isPending: true,
    } as never);

    const { getByTestId } = await render(<Invites />);

    expect(getByTestId("loading-dots").props.accessibilityLabel).toBe("#fff");
  });
});
