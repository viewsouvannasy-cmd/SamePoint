import axios from "axios";
import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";

import { logOut } from "@/api/auth/auth-func";
import { socket } from "@/app/_layout";

// ─── Mocks ───────────────────────────────────────────────────────────────────

jest.mock("axios");
jest.mock("expo-router", () => ({
  router: {
    dismissAll: jest.fn(),
    replace: jest.fn(),
  },
}));
jest.mock("expo-secure-store", () => ({
  getItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));
jest.mock("@/config/env", () => ({
  SERVER_HOST: "https://api.example.com",
}));
jest.mock("@/app/_layout", () => ({
  socket: Promise.resolve({
    close: jest.fn(),
  }),
}));

const mockedAxios = jest.mocked(axios);
const mockedGetItemAsync = jest.mocked(SecureStore.getItemAsync);
const mockedDeleteItemAsync = jest.mocked(SecureStore.deleteItemAsync);
const mockedDismissAll = jest.mocked(router.dismissAll);
const mockedReplace = jest.mocked(router.replace);

// ─── Tests ────────────────────────────────────────────────────────────────────

describe("logOut", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedGetItemAsync.mockResolvedValue("stored-refresh-token");
    mockedDeleteItemAsync.mockResolvedValue();
    mockedAxios.get.mockResolvedValue({ data: { ok: true } });
  });

  it("reads refreshToken, calls logout endpoint, deletes token, closes socket, and navigates to signin", async () => {
    await logOut();
    const resolvedSocket = await socket;

    expect(mockedGetItemAsync).toHaveBeenCalledWith("refreshToken");
    expect(mockedAxios.get).toHaveBeenCalledWith(
      "https://api.example.com/api/v1/auth/mobile/logout",
      {
        headers: { Authorization: "Bearer stored-refresh-token" },
      },
    );
    expect(mockedDeleteItemAsync).toHaveBeenCalledWith("refreshToken");
    expect(resolvedSocket?.close).toHaveBeenCalledTimes(1);
    expect(mockedDismissAll).toHaveBeenCalledTimes(1);
    expect(mockedReplace).toHaveBeenCalledWith("/(auth)/signin");
  });

  it("still deletes token, closes socket, and navigates to signin when logout request fails", async () => {
    mockedAxios.get.mockRejectedValueOnce(new Error("Logout request failed"));

    await expect(logOut()).resolves.toBeUndefined();
    const resolvedSocket = await socket;

    expect(mockedDeleteItemAsync).toHaveBeenCalledWith("refreshToken");
    expect(resolvedSocket?.close).toHaveBeenCalledTimes(1);
    expect(mockedDismissAll).toHaveBeenCalledTimes(1);
    expect(mockedReplace).toHaveBeenCalledWith("/(auth)/signin");
  });

  it("still deletes token, closes socket, and navigates to signin when SecureStore.getItemAsync fails", async () => {
    mockedGetItemAsync.mockRejectedValueOnce(new Error("Keychain error"));

    await expect(logOut()).resolves.toBeUndefined();
    const resolvedSocket = await socket;

    expect(mockedAxios.get).not.toHaveBeenCalled();
    expect(mockedDeleteItemAsync).toHaveBeenCalledWith("refreshToken");
    expect(resolvedSocket?.close).toHaveBeenCalledTimes(1);
    expect(mockedDismissAll).toHaveBeenCalledTimes(1);
    expect(mockedReplace).toHaveBeenCalledWith("/(auth)/signin");
  });
})
