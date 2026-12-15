import axios, { isAxiosError } from "axios";

import { sendInvitation } from "@/api/project/project-func";
import { getAccessToken } from "@/store/token/accessToken";
import { handleAccessTokenError } from "@/utils/handleError";

// ─── Mocks ───────────────────────────────────────────────────────────────────

jest.mock("axios");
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
const mockedIsAxiosError = jest.mocked(isAxiosError);
const mockedGetAccessToken = jest.mocked(getAccessToken);
const mockedHandleAccessTokenError = jest.mocked(handleAccessTokenError);

// ─── Fixtures ─────────────────────────────────────────────────────────────────

const payload = {
  p_id: 9,
  to_user_id: 22,
  position: "Designer",
};

// ─── Tests ────────────────────────────────────────────────────────────────────

describe("sendInvitation", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedGetAccessToken.mockReturnValue("access-token");
    mockedAxios.post.mockResolvedValue({});
    mockedIsAxiosError.mockReturnValue(false);
  });

  it("sends POST /api/v1/project/:p_id/invitation with position, to_user_id, and Bearer token", async () => {
    const result = await sendInvitation(false, payload);

    expect(mockedAxios.post).toHaveBeenCalledWith(
      "https://api.example.com/api/v1/project/9/invitation",
      { position: "Designer", to_user_id: 22 },
      { headers: { Authorization: "Bearer access-token" } },
    );
    expect(result).toBeUndefined();
  });

  it("rethrows 400 ALREADY_GOT_INVITATION axios errors directly", async () => {
    const error = {
      status: 400,
      response: { data: { msg: "ALREADY_GOT_INVITATION" } },
    };
    mockedAxios.post.mockRejectedValueOnce(error);
    mockedIsAxiosError.mockReturnValueOnce(true);

    await expect(sendInvitation(false, payload)).rejects.toEqual(error);

    expect(mockedHandleAccessTokenError).not.toHaveBeenCalled();
  });

  it("delegates other 400 errors without ALREADY_GOT_INVITATION to handleAccessTokenError", async () => {
    const error = {
      status: 400,
      response: { data: { msg: "Position is required" } },
    };
    mockedAxios.post.mockRejectedValueOnce(error);
    mockedIsAxiosError.mockReturnValueOnce(true);
    mockedHandleAccessTokenError.mockRejectedValueOnce(error);

    await expect(sendInvitation(false, payload)).rejects.toEqual(error);

    expect(mockedHandleAccessTokenError).toHaveBeenCalledWith(
      error,
      false,
      expect.any(Function),
    );
  });

  it("delegates 401 errors to handleAccessTokenError and retries with isRetry=true", async () => {
    const error = {
      status: 401,
      response: { data: { msg: "Unauthorized" } },
    };
    mockedAxios.post.mockRejectedValueOnce(error).mockResolvedValueOnce({});
    mockedIsAxiosError.mockReturnValueOnce(true);
    mockedHandleAccessTokenError.mockImplementationOnce(
      async (_err, _isRetry, retry) => await retry(),
    );

    await sendInvitation(false, payload);

    expect(mockedHandleAccessTokenError).toHaveBeenCalledWith(
      error,
      false,
      expect.any(Function),
    );
    expect(mockedAxios.post).toHaveBeenCalledTimes(2);
  });

  it("passes isRetry=true to handleAccessTokenError when already retrying", async () => {
    const error = new Error("network error");
    mockedAxios.post.mockRejectedValueOnce(error);
    mockedHandleAccessTokenError.mockRejectedValueOnce(error);

    await expect(sendInvitation(true, payload)).rejects.toThrow(
      "network error",
    );

    expect(mockedHandleAccessTokenError).toHaveBeenCalledWith(
      error,
      true,
      expect.any(Function),
    );
  });
});
