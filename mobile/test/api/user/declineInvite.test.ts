import axios from "axios";

import { declineInvite } from "@/api/user/user-func";
import { getAccessToken } from "@/store/token/accessToken";
import { handleAccessTokenError } from "@/utils/handleError";

// ─── Mocks ───────────────────────────────────────────────────────────────────

jest.mock("axios");
jest.mock("expo-file-system/legacy", () => ({
  uploadAsync: jest.fn(),
  FileSystemUploadType: { MULTIPART: 1 },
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

// ─── Tests ────────────────────────────────────────────────────────────────────

describe("declineInvite", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedGetAccessToken.mockReturnValue("access-token");
  });

  it("sends POST /api/v1/user/invitation/:inbox_id/decline with Bearer token", async () => {
    mockedAxios.post.mockResolvedValueOnce({});

    const result = await declineInvite(false, { inbox_id: 8 });

    expect(mockedAxios.post).toHaveBeenCalledWith(
      "https://api.example.com/api/v1/user/invitation/8/decline",
      {},
      { headers: { Authorization: "Bearer access-token" } },
    );
    expect(result).toBeUndefined();
  });

  it("delegates errors to handleAccessTokenError and retries with isRetry=true", async () => {
    const error = new Error("401");
    mockedAxios.post
      .mockRejectedValueOnce(error)
      .mockResolvedValueOnce({});

    mockedHandleAccessTokenError.mockImplementationOnce(
      async (_err, _isRetry, retry) => await retry(),
    );

    await declineInvite(false, { inbox_id: 8 });

    expect(mockedHandleAccessTokenError).toHaveBeenCalledWith(
      error,
      false,
      expect.any(Function),
    );
    expect(mockedAxios.post).toHaveBeenCalledTimes(2);
    expect(mockedAxios.post).toHaveBeenLastCalledWith(
      "https://api.example.com/api/v1/user/invitation/8/decline",
      {},
      { headers: { Authorization: "Bearer access-token" } },
    );
  });

  it("passes isRetry=true to handleAccessTokenError when already retrying", async () => {
    const error = new Error("401");
    mockedAxios.post.mockRejectedValueOnce(error);
    mockedHandleAccessTokenError.mockRejectedValueOnce(error);

    await expect(declineInvite(true, { inbox_id: 8 })).rejects.toThrow("401");

    expect(mockedHandleAccessTokenError).toHaveBeenCalledWith(
      error,
      true,
      expect.any(Function),
    );
  });
});
