import React from "react";
import * as ReactNative from "react-native";
import { Alert } from "react-native";
import { render, fireEvent, act } from "@testing-library/react-native";

import AddMembers from "@/app/(project)/add-members";
import { useCurrentMember } from "@/context/useCurrentMember";
import {
  useSearchUserToJoinProject,
  useSendInvitation,
} from "@/api/project/project";
import type {
  ProjectDetailAndCurrentMemberInfo,
  SearchUser,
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

jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 16, left: 0, right: 0 }),
}));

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

jest.mock("@/components/avatar/UserProfile", () => {
  const { View } =
    jest.requireActual<typeof import("react-native")>("react-native");
  return {
    UserProfile: ({
      avatar_seed,
      url,
      size,
      ring,
    }: {
      avatar_seed: string;
      url?: string | null;
      size?: number;
      ring?: boolean;
    }) => (
      <View
        testID="user-profile"
        accessibilityLabel={JSON.stringify({ avatar_seed, url, size, ring })}
      />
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
  useSearchUserToJoinProject: jest.fn(),
  useSendInvitation: jest.fn(),
}));

const mockedUseCurrentMember = jest.mocked(useCurrentMember);
const mockedUseSearchUserToJoinProject = jest.mocked(
  useSearchUserToJoinProject,
);
const mockedUseSendInvitation = jest.mocked(useSendInvitation);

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

const mockUsers: SearchUser[] = [
  {
    user_id: 2,
    user_name: "Alice",
    avatar_seed: "seed-alice",
    profile_url: "https://example.com/alice.png",
  },
  {
    user_id: 3,
    user_name: "Bob",
    avatar_seed: "seed-bob",
    profile_url: null,
  },
];

// ─── Tests ────────────────────────────────────────────────────────────────────

describe("AddMembers", () => {
  let mockMutate: jest.Mock;
  let useColorSchemeSpy: jest.SpyInstance;
  let alertSpy: jest.SpyInstance;

  beforeEach(() => {
    jest.clearAllMocks();
    mockMutate = jest.fn();

    mockedUseCurrentMember.mockReturnValue({
      data: mockProjectMember,
    } as never);

    mockedUseSearchUserToJoinProject.mockReturnValue({
      data: { ok: true, msg: "success", data: [] },
      isFetching: false,
    } as never);

    mockedUseSendInvitation.mockReturnValue({
      mutate: mockMutate,
      isPending: false,
    } as never);

    useColorSchemeSpy = jest
      .spyOn(ReactNative, "useColorScheme")
      .mockReturnValue("light");

    alertSpy = jest.spyOn(Alert, "alert").mockImplementation(jest.fn());
  });

  afterEach(() => {
    useColorSchemeSpy.mockRestore();
    alertSpy.mockRestore();
    jest.useRealTimers();
  });

  it("renders initial UI state with search input and read-only role input", async () => {
    const { getByText, getByPlaceholderText, queryByText, queryByTestId } =
      await render(<AddMembers />);

    expect(mockedUseSearchUserToJoinProject).toHaveBeenCalledWith(25, "");
    expect(getByText("FIND A PERSON")).toBeTruthy();
    expect(getByPlaceholderText("Search by username")).toBeTruthy();
    expect(getByText("ROLE")).toBeTruthy();

    const roleInput = getByPlaceholderText("Defind the role");
    expect(roleInput.props.readOnly).toBe(true);
    expect(getByText("Send invite to ")).toBeTruthy();
    expect(queryByText("Not found user")).toBeNull();
    expect(queryByTestId("spinner-load")).toBeNull();
  });

  it("shows spinner while searching with non-empty input and 'Not found user' when search returns empty", async () => {
    mockedUseSearchUserToJoinProject.mockReturnValue({
      data: { ok: true, msg: "success", data: [] },
      isFetching: true,
    } as never);

    const { getByPlaceholderText, getByTestId, getByText, queryByText } =
      await render(<AddMembers />);

    await fireEvent.changeText(
      getByPlaceholderText("Search by username"),
      "ali",
    );

    expect(mockedUseSearchUserToJoinProject).toHaveBeenLastCalledWith(
      25,
      "ali",
    );
    expect(getByTestId("spinner-load").props.accessibilityLabel).toBe("black");
    expect(queryByText("Not found user")).toBeNull();

    mockedUseSearchUserToJoinProject.mockReturnValue({
      data: { ok: true, msg: "success", data: [] },
      isFetching: false,
    } as never);

    await fireEvent.changeText(
      getByPlaceholderText("Search by username"),
      "zzz",
    );

    expect(getByText("Not found user")).toBeTruthy();
  });

  it("renders search results, selects a user, enables role input, and clears selection", async () => {
    mockedUseSearchUserToJoinProject.mockImplementation(
      (_, search) =>
        ({
          data: {
            ok: true,
            msg: "success",
            data: search.length > 0 ? mockUsers : [],
          },
          isFetching: false,
        }) as never,
    );

    const {
      getByPlaceholderText,
      getByText,
      getByTestId,
      queryByPlaceholderText,
      queryByText,
    } = await render(<AddMembers />);

    await fireEvent.changeText(
      getByPlaceholderText("Search by username"),
      "al",
    );
    expect(getByText("Bob")).toBeTruthy();

    await fireEvent.press(getByText("Alice"));

    expect(queryByPlaceholderText("Search by username")).toBeNull();
    expect(queryByText("Bob")).toBeNull();
    expect(getByText("Alice")).toBeTruthy();
    expect(getByPlaceholderText("Defind the role").props.readOnly).toBe(false);
    expect(getByText("Send invite to Alice")).toBeTruthy();

    await fireEvent.press(getByTestId("icon-plus"));

    expect(getByPlaceholderText("Search by username")).toBeTruthy();
    expect(getByPlaceholderText("Defind the role").props.readOnly).toBe(true);
  });

  it("does not call mutate when user or role or currentMember is missing", async () => {
    const { getByText, getByPlaceholderText } = await render(<AddMembers />);

    await fireEvent.press(getByText("Send invite to "));
    expect(mockMutate).not.toHaveBeenCalled();

    mockedUseSearchUserToJoinProject.mockReturnValue({
      data: { ok: true, msg: "success", data: [mockUsers[0]] },
      isFetching: false,
    } as never);
    await fireEvent.changeText(
      getByPlaceholderText("Search by username"),
      "al",
    );
    await fireEvent.press(getByText("Alice"));

    // Role is still empty
    await fireEvent.press(getByText("Send invite to Alice"));
    expect(mockMutate).not.toHaveBeenCalled();

    // Missing currentMember
    mockedUseCurrentMember.mockReturnValue({ data: null } as never);
    await fireEvent.changeText(
      getByPlaceholderText("Defind the role"),
      "Backend",
    );
    await fireEvent.press(getByText("Send invite to Alice"));
    expect(mockMutate).not.toHaveBeenCalled();
  });

  it("submits invitation, shows Success state on onSuccess, and resets after 2 seconds", async () => {
    jest.useFakeTimers();
    mockedUseSearchUserToJoinProject.mockReturnValue({
      data: { ok: true, msg: "success", data: [mockUsers[0]] },
      isFetching: false,
    } as never);

    const { getByPlaceholderText, getByText, getByTestId, queryByText } =
      await render(<AddMembers />);

    await fireEvent.changeText(
      getByPlaceholderText("Search by username"),
      "al",
    );
    await fireEvent.press(getByText("Alice"));
    await fireEvent.changeText(
      getByPlaceholderText("Defind the role"),
      "Backend",
    );
    await fireEvent.press(getByText("Send invite to Alice"));

    expect(mockMutate).toHaveBeenCalledWith(
      {
        p_id: 25,
        position: "Backend",
        to_user_id: 2,
      },
      expect.objectContaining({
        onSuccess: expect.any(Function),
        onError: expect.any(Function),
      }),
    );

    const { onSuccess } = mockMutate.mock.calls[0][1];
    await act(async () => {
      onSuccess();
    });

    expect(getByText("Success")).toBeTruthy();
    expect(getByTestId("icon-tick")).toBeTruthy();
    expect(queryByText("Send invite to Alice")).toBeNull();

    await act(async () => {
      jest.advanceTimersByTime(2000);
    });

    expect(queryByText("Success")).toBeNull();
    expect(getByPlaceholderText("Search by username")).toBeTruthy();
    expect(getByPlaceholderText("Defind the role").props.value).toBe("");
    expect(getByText("Send invite to ")).toBeTruthy();
  });

  it("shows alert and clears selected user on onError", async () => {
    mockedUseSearchUserToJoinProject.mockReturnValue({
      data: { ok: true, msg: "success", data: [mockUsers[0]] },
      isFetching: false,
    } as never);

    const { getByPlaceholderText, getByText } = await render(<AddMembers />);

    await fireEvent.changeText(
      getByPlaceholderText("Search by username"),
      "al",
    );
    await fireEvent.press(getByText("Alice"));
    await fireEvent.changeText(
      getByPlaceholderText("Defind the role"),
      "Backend",
    );
    await fireEvent.press(getByText("Send invite to Alice"));

    const { onError } = mockMutate.mock.calls[0][1];
    await act(async () => {
      onError(new Error("ALREADY_GOT_INVITATION"));
    });

    expect(alertSpy).toHaveBeenCalledWith(
      "You already have send invite to Alice",
    );
    expect(getByPlaceholderText("Search by username")).toBeTruthy();
  });

  it("renders LoadingDots and disables submit while pending, and applies dark mode colors", async () => {
    useColorSchemeSpy.mockReturnValue("dark");
    mockedUseSearchUserToJoinProject.mockReturnValue({
      data: { ok: true, msg: "success", data: [] },
      isFetching: true,
    } as never);
    mockedUseSendInvitation.mockReturnValue({
      mutate: mockMutate,
      isPending: true,
    } as never);

    const { getByPlaceholderText, getByTestId, queryByText } = await render(
      <AddMembers />,
    );

    await fireEvent.changeText(
      getByPlaceholderText("Search by username"),
      "al",
    );

    expect(getByTestId("spinner-load").props.accessibilityLabel).toBe("white");

    const dots = getByTestId("loading-dots");
    expect(dots.props.accessibilityLabel).toBe("#000");
    expect(queryByText("Send invite to ")).toBeNull();

    await fireEvent.press(dots);
    expect(mockMutate).not.toHaveBeenCalled();
  });
});
