import React from "react";
import * as ReactNative from "react-native";
import { render, fireEvent } from "@testing-library/react-native";

import { MemberItem } from "@/components/app/project/member/MemberItem";
import { useCurrentMember } from "@/context/useCurrentMember";
import type {
  ProjectDetailAndCurrentMemberInfo,
  ProjectMembers,
} from "@/types/data";

// ─── Mocks ───────────────────────────────────────────────────────────────────

const mockPush = jest.fn();

jest.mock("expo-router", () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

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

jest.mock("@/context/useCurrentMember", () => ({
  useCurrentMember: jest.fn(),
}));

const mockedUseCurrentMember = jest.mocked(useCurrentMember);

const mockCurrentMember: ProjectDetailAndCurrentMemberInfo = {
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

const makeMember = (
  overrides: Partial<ProjectMembers> = {},
): ProjectMembers => ({
  m_id: 11,
  user_name: "Bob",
  avatar_seed: "seed-bob",
  profile_url: "https://example.com/bob.png",
  position: "Backend Developer",
  ...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────────

describe("MemberItem", () => {
  let useColorSchemeSpy: jest.SpyInstance;

  beforeEach(() => {
    jest.clearAllMocks();

    mockedUseCurrentMember.mockReturnValue({
      data: mockCurrentMember,
    } as never);

    useColorSchemeSpy = jest
      .spyOn(ReactNative, "useColorScheme")
      .mockReturnValue("light");
  });

  afterEach(() => {
    useColorSchemeSpy.mockRestore();
  });

  it("renders member name, role, UserProfile, and chevron icon without 'You' badge for another member", async () => {
    const item = makeMember();
    const { getByText, getByTestId, queryByText } = await render(
      <MemberItem item={item} />,
    );

    expect(getByText("Bob")).toBeTruthy();
    expect(getByText("Role: Backend Developer")).toBeTruthy();
    expect(queryByText("You")).toBeNull();

    expect(getByTestId("user-profile").props.accessibilityLabel).toBe(
      JSON.stringify({
        avatar_seed: "seed-bob",
        url: "https://example.com/bob.png",
        size: 40,
      }),
    );

    expect(getByTestId("icon-chevron").props.accessibilityLabel).toBe(
      "#525252",
    );
  });

  it("renders 'You' badge with light mode styling when item matches currentMember", async () => {
    const item = makeMember({
      m_id: 10,
      user_name: "Alice",
      profile_url: null,
    });
    const { getByText, getByTestId } = await render(<MemberItem item={item} />);

    const youBadge = getByText("You");
    expect(youBadge).toBeTruthy();
    expect(youBadge.props.className).toContain("bg-purple-200 text-purple-500");
    expect(getByTestId("user-profile").props.accessibilityLabel).toBe(
      JSON.stringify({
        avatar_seed: "seed-bob",
        url: null,
        size: 40,
      }),
    );
  });

  it("does not render 'You' badge when currentMember is null", async () => {
    mockedUseCurrentMember.mockReturnValue({
      data: null,
    } as never);

    const { queryByText } = await render(<MemberItem item={makeMember()} />);

    expect(queryByText("You")).toBeNull();
  });

  it("applies dark mode colors to chevron icon and 'You' badge", async () => {
    useColorSchemeSpy.mockReturnValue("dark");
    const item = makeMember({ m_id: 10, user_name: "Alice" });

    const { getByText, getByTestId } = await render(<MemberItem item={item} />);

    expect(getByText("You").props.className).toContain(
      "bg-[#573381af] text-purple-300",
    );
    expect(getByTestId("icon-chevron").props.accessibilityLabel).toBe(
      "#b5b5b5",
    );
  });

  it("navigates to member detail screen with m_id param when pressed", async () => {
    const item = makeMember({ m_id: 42 });
    const { getByText } = await render(<MemberItem item={item} />);

    await fireEvent.press(getByText("Bob"));

    expect(mockPush).toHaveBeenCalledTimes(1);
    expect(mockPush).toHaveBeenCalledWith({
      pathname: "/(project)/(members)/[m_id]",
      params: { m_id: 42 },
    });
  });
});
