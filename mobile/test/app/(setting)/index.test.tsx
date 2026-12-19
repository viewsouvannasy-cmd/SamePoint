import React from "react";
import * as ReactNative from "react-native";
import { Appearance } from "react-native";
import { render, fireEvent, waitFor } from "@testing-library/react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

import Setting from "@/app/(setting)/index";
import { useGetUserData } from "@/api/user/user";
import { useLogOut } from "@/api/auth/auth";

// ─── Mocks ───────────────────────────────────────────────────────────────────

const mockPush = jest.fn();

jest.mock("expo-router", () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 20, left: 0, right: 0 }),
}));

jest.mock("@react-native-async-storage/async-storage", () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
}));

jest.mock("@/components/icon/Icon", () => {
  const { Text } = jest.requireActual<typeof import("react-native")>("react-native");
  return function MockIcon({ name, color }: { name: string; color?: string }) {
    return (
      <Text testID={`icon-${name}`} accessibilityLabel={color}>
        {name}
      </Text>
    );
  };
});

jest.mock("@/components/avatar/UserProfile", () => {
  const { View } = jest.requireActual<typeof import("react-native")>("react-native");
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

jest.mock("@/components/load-state/LoadingDots", () => {
  const { View } = jest.requireActual<typeof import("react-native")>("react-native");
  return function MockLoadingDots({ color }: { color?: string }) {
    return <View testID="loading-dots" accessibilityLabel={color} />;
  };
});

jest.mock("@/api/user/user", () => ({
  useGetUserData: jest.fn(),
}));

jest.mock("@/api/auth/auth", () => ({
  useLogOut: jest.fn(),
}));

const mockedUseGetUserData = jest.mocked(useGetUserData);
const mockedUseLogOut = jest.mocked(useLogOut);
const mockedAsyncStorage = jest.mocked(AsyncStorage);

const mockUser = {
  user_name: "Alice",
  user_email: "alice@example.com",
  avatar_seed: "seed-alice",
  profile_url: "https://example.com/alice.png",
  total_archive_project: 3,
};

// ─── Tests ────────────────────────────────────────────────────────────────────

describe("Setting", () => {
  let mockMutate: jest.Mock;
  let setColorSchemeSpy: jest.SpyInstance;
  let useColorSchemeSpy: jest.SpyInstance;

  beforeEach(() => {
    jest.clearAllMocks();
    mockMutate = jest.fn();

    mockedUseGetUserData.mockReturnValue({
      data: {
        ok: true,
        msg: "success",
        data: [mockUser],
      },
    } as never);

    mockedUseLogOut.mockReturnValue({
      mutate: mockMutate,
      isPending: false,
    } as never);

    mockedAsyncStorage.getItem.mockResolvedValue(null);
    mockedAsyncStorage.setItem.mockResolvedValue(undefined);

    setColorSchemeSpy = jest
      .spyOn(Appearance, "setColorScheme")
      .mockImplementation(jest.fn());
    useColorSchemeSpy = jest
      .spyOn(ReactNative, "useColorScheme")
      .mockReturnValue("light");
  });

  afterEach(() => {
    setColorSchemeSpy.mockRestore();
    useColorSchemeSpy.mockRestore();
  });

  it("renders user profile, account info, archived project count, appearance options, and log out button", async () => {
    const { getByText, getAllByText, getByTestId } = await render(<Setting />);

    await waitFor(() => {
      expect(mockedAsyncStorage.getItem).toHaveBeenCalledWith("theme");
    });

    expect(getAllByText("Alice")).toHaveLength(2);
    expect(getAllByText("alice@example.com")).toHaveLength(2);
    expect(getByText("ACCOUNT")).toBeTruthy();
    expect(getByText("User name")).toBeTruthy();
    expect(getByText("Email")).toBeTruthy();
    expect(getByText("PROJECTS")).toBeTruthy();
    expect(getByText("Archived projects")).toBeTruthy();
    expect(getByText("3")).toBeTruthy();
    expect(getByText("APPEARANCE")).toBeTruthy();
    expect(getByText("Color theme")).toBeTruthy();
    expect(getByText("Light")).toBeTruthy();
    expect(getByText("Dark")).toBeTruthy();
    expect(getByText("System")).toBeTruthy();
    expect(getByText("Log out")).toBeTruthy();

    const profile = getByTestId("user-profile");
    expect(profile.props.accessibilityLabel).toBe(
      JSON.stringify({
        avatar_seed: "seed-alice",
        url: "https://example.com/alice.png",
        size: 55,
        ring: false,
      }),
    );
  });

  it("renders placeholder avatar when userData is not loaded yet", async () => {
    mockedUseGetUserData.mockReturnValue({
      data: undefined,
    } as never);

    const { queryByTestId, getByText } = await render(<Setting />);

    await waitFor(() => {
      expect(mockedAsyncStorage.getItem).toHaveBeenCalledWith("theme");
    });

    expect(queryByTestId("user-profile")).toBeNull();
    expect(getByText("User name")).toBeTruthy();
    expect(getByText("Log out")).toBeTruthy();
  });

  it("defaults theme to system when AsyncStorage has no saved theme", async () => {
    const { getByText } = await render(<Setting />);

    await waitFor(() => {
      expect(getByText("System").parent?.props.className).toContain(
        "border-blue-500",
      );
    });
  });

  it("loads saved theme from AsyncStorage on mount", async () => {
    mockedAsyncStorage.getItem.mockResolvedValueOnce("dark");

    const { getByText } = await render(<Setting />);

    await waitFor(() => {
      expect(getByText("Dark").parent?.props.className).toContain(
        "border-blue-500",
      );
    });
  });

  it("navigates to edit-profile with user params when camera button is pressed", async () => {
    const { getByTestId } = await render(<Setting />);

    await fireEvent.press(getByTestId("icon-camera"));

    expect(mockPush).toHaveBeenCalledWith({
      pathname: "/(setting)/edit-profile",
      params: {
        profile_url: "https://example.com/alice.png",
        avatar_seed: "seed-alice",
      },
    });
  });

  it("navigates to change-user-name when User name row is pressed", async () => {
    const { getByText } = await render(<Setting />);

    await fireEvent.press(getByText("User name"));

    expect(mockPush).toHaveBeenCalledWith("/(setting)/change-user-name");
  });

  it("navigates to archive-project when Archived projects row is pressed", async () => {
    const { getByText } = await render(<Setting />);

    await fireEvent.press(getByText("Archived projects"));

    expect(mockPush).toHaveBeenCalledWith("/(setting)/archive-project");
  });

  it("switches theme to light, dark, and system and persists selection", async () => {
    const { getByText } = await render(<Setting />);

    await fireEvent.press(getByText("Light"));
    expect(setColorSchemeSpy).toHaveBeenCalledWith("light");
    expect(mockedAsyncStorage.setItem).toHaveBeenCalledWith("theme", "light");

    await fireEvent.press(getByText("Dark"));
    expect(setColorSchemeSpy).toHaveBeenCalledWith("dark");
    expect(mockedAsyncStorage.setItem).toHaveBeenCalledWith("theme", "dark");

    await fireEvent.press(getByText("System"));
    expect(setColorSchemeSpy).toHaveBeenCalledWith("auto");
    expect(mockedAsyncStorage.setItem).toHaveBeenCalledWith("theme", "system");
  });

  it("calls logOut mutate when Log out button is pressed", async () => {
    const { getByText } = await render(<Setting />);

    await fireEvent.press(getByText("Log out"));

    expect(mockMutate).toHaveBeenCalledTimes(1);
  });

  it("renders LoadingDots and disables Log out button while mutation is pending", async () => {
    mockedUseLogOut.mockReturnValue({
      mutate: mockMutate,
      isPending: true,
    } as never);

    const { getByTestId, queryByText } = await render(<Setting />);

    const dots = getByTestId("loading-dots");
    expect(dots).toBeTruthy();
    expect(dots.props.accessibilityLabel).toBe("#d93025");
    expect(queryByText("Log out")).toBeNull();

    await fireEvent.press(dots);
    expect(mockMutate).not.toHaveBeenCalled();
  });

  it("uses dark mode icon and LoadingDots colors when colorScheme is dark", async () => {
    useColorSchemeSpy.mockReturnValue("dark");
    mockedUseLogOut.mockReturnValue({
      mutate: mockMutate,
      isPending: true,
    } as never);

    const { getByTestId } = await render(<Setting />);

    expect(getByTestId("icon-camera").props.accessibilityLabel).toBe("#fff");
    expect(getByTestId("icon-user").props.accessibilityLabel).toBe("#b5b5b5");
    expect(getByTestId("loading-dots").props.accessibilityLabel).toBe(
      "#a72d27",
    );
  });
});
