import * as FileSystem from "expo-file-system/legacy";

import { changeProfile } from "@/api/user/user-func";
import { getAccessToken } from "@/store/token/accessToken";
import { handleAccessTokenError } from "@/utils/handleError";

// ─── Mocks ───────────────────────────────────────────────────────────────────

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

const mockedUploadAsync = jest.mocked(FileSystem.uploadAsync);
const mockedGetAccessToken = jest.mocked(getAccessToken);
const mockedHandleAccessTokenError = jest.mocked(handleAccessTokenError);

// ─── Tests ────────────────────────────────────────────────────────────────────

describe("changeProfile", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedGetAccessToken.mockReturnValue("access-token");
  });

  it("uploads profile image via multipart PUT and resolves when status is 2xx", async () => {
    mockedUploadAsync.mockResolvedValueOnce({
      status: 202,
      body: JSON.stringify({ ok: true }),
      headers: {},
      mimeType: "application/json",
    });

    const result = await changeProfile(false, {
      new_profile: "file:///tmp/avatar.jpg",
    });

    expect(mockedUploadAsync).toHaveBeenCalledWith(
      "https://api.example.com/api/v1/user/profile",
      "file:///tmp/avatar.jpg",
      {
        httpMethod: "PUT",
        uploadType: FileSystem.FileSystemUploadType.MULTIPART,
        fieldName: "new_profile",
        mimeType: "image/jpeg",
        headers: { Authorization: "Bearer access-token" },
      },
    );
    expect(result).toBeUndefined();
  });

  it("throws on non-2xx upload status, delegates to handleAccessTokenError, and retries", async () => {
    mockedUploadAsync
      .mockResolvedValueOnce({
        status: 401,
        body: "Unauthorized",
        headers: {},
        mimeType: null,
      })
      .mockResolvedValueOnce({
        status: 202,
        body: JSON.stringify({ ok: true }),
        headers: {},
        mimeType: "application/json",
      });

    mockedHandleAccessTokenError.mockImplementationOnce(
      async (_err, _isRetry, retry) => await retry(),
    );

    await changeProfile(false, { new_profile: "file:///tmp/avatar.jpg" });

    expect(mockedHandleAccessTokenError).toHaveBeenCalledWith(
      new Error("Upload failed: 401 Unauthorized"),
      false,
      expect.any(Function),
    );
    expect(mockedUploadAsync).toHaveBeenCalledTimes(2);
  });

  it("delegates uploadAsync rejections to handleAccessTokenError and retries with isRetry=true", async () => {
    const error = new Error("Network error");
    mockedUploadAsync
      .mockRejectedValueOnce(error)
      .mockResolvedValueOnce({
        status: 200,
        body: "",
        headers: {},
        mimeType: null,
      });

    mockedHandleAccessTokenError.mockImplementationOnce(
      async (_err, _isRetry, retry) => await retry(),
    );

    await changeProfile(false, { new_profile: "file:///tmp/avatar.jpg" });

    expect(mockedHandleAccessTokenError).toHaveBeenCalledWith(
      error,
      false,
      expect.any(Function),
    );
    expect(mockedUploadAsync).toHaveBeenCalledTimes(2);
  });

  it("passes isRetry=true to handleAccessTokenError when already retrying", async () => {
    mockedUploadAsync.mockResolvedValueOnce({
      status: 500,
      body: "Server Error",
      headers: {},
      mimeType: null,
    });
    mockedHandleAccessTokenError.mockRejectedValueOnce(
      new Error("Upload failed: 500 Server Error"),
    );

    await expect(
      changeProfile(true, { new_profile: "file:///tmp/avatar.jpg" }),
    ).rejects.toThrow("Upload failed: 500 Server Error");

    expect(mockedHandleAccessTokenError).toHaveBeenCalledWith(
      new Error("Upload failed: 500 Server Error"),
      true,
      expect.any(Function),
    );
  });
});
