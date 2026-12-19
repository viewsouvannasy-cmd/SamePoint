import axios from "axios";

import { updateExpoPushToken } from "@/api/auth/auth-func";
import { getAccessToken } from "@/store/token/accessToken";
import { handleAccessTokenError } from "@/utils/handleError";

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
jest.mock("@/app/_layout", () => ({
  socket: Promise.resolve({ close: jest.fn() }),
}));
jest.mock("@/store/token/accessToken", () => ({
  getAccessToken: jest.fn(),
}));
jest.mock("@/utils/handleError", () => ({
  handleAccessTokenError: jest.fn(),
}));
jest.mock("@/config/env", () => ({
  SERVER_HOST: "https://api.example.com",
}));

const mockedAxios = jest.mocked(axios);
const mockedGetAccessToken = jest.mocked(getAccessToken);
const mockedHandleAccessTokenError = jest.mocked(handleAccessTokenError);

describe("updateExpoPushToken", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedGetAccessToken.mockReturnValue("access-token");
    mockedAxios.put.mockResolvedValue({});
  });

  it("calls PUT /api/v1/auth/mobile/push-token with the token and Bearer header", async () => {
    const result = await updateExpoPushToken(false, {
      expo_push_token: "ExponentPushToken[abc]",
    });

    expect(mockedAxios.put).toHaveBeenCalledWith(
      "https://api.example.com/api/v1/auth/mobile/push-token",
      { expo_push_token: "ExponentPushToken[abc]" },
      { headers: { Authorization: "Bearer access-token" } },
    );
    expect(result).toBeUndefined();
  });

  it("uses null token when no access token is stored", async () => {
    mockedGetAccessToken.mockReturnValue(null);

    await updateExpoPushToken(false, { expo_push_token: "ExponentPushToken[abc]" });

    expect(mockedAxios.put).toHaveBeenCalledWith(
      "https://api.example.com/api/v1/auth/mobile/push-token",
      { expo_push_token: "ExponentPushToken[abc]" },
      { headers: { Authorization: "Bearer null" } },
    );
  });

  it("delegates errors to handleAccessTokenError and retries with isRetry=true", async () => {
    const error = new Error("401");
    mockedAxios.put.mockRejectedValueOnce(error).mockResolvedValueOnce({});
    mockedHandleAccessTokenError.mockImplementationOnce(
      async (_err, _isRetry, retry) => retry(),
    );

    await updateExpoPushToken(false, { expo_push_token: "ExponentPushToken[abc]" });

    expect(mockedHandleAccessTokenError).toHaveBeenCalledWith(
      error,
      false,
      expect.any(Function),
    );
    expect(mockedAxios.put).toHaveBeenCalledTimes(2);
  });

  it("passes isRetry=true to handleAccessTokenError when already retrying", async () => {
    const error = new Error("401");
    mockedAxios.put.mockRejectedValueOnce(error);
    mockedHandleAccessTokenError.mockRejectedValueOnce(error);

    await expect(
      updateExpoPushToken(true, { expo_push_token: "ExponentPushToken[abc]" }),
    ).rejects.toThrow("401");

    expect(mockedHandleAccessTokenError).toHaveBeenCalledWith(
      error,
      true,
      expect.any(Function),
    );
  });
});
