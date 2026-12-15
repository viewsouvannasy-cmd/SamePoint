import axios from "axios";

import { getInviteData } from "@/api/user/user-func";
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

// ─── Fixtures ─────────────────────────────────────────────────────────────────

const mockInvites = {
  ok: true,
  msg: "Get invite data success",
  data: [
    {
      inbox_id: 1,
      p_id: 10,
      project_name: "SamePoint",
      user_send_invite_name: "Alice",
      user_send_invite_seed: "seed123",
      user_send_invite_profile_url: null,
      position: "Frontend Developer",
      status: "pending",
      create_at: "2026-01-01T00:00:00.000Z",
    },
  ],
};

// ─── Tests ────────────────────────────────────────────────────────────────────

describe("getInviteData", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedGetAccessToken.mockReturnValue("access-token");
  });

  it("calls /api/v1/user/invitation with Bearer token and returns data", async () => {
    mockedAxios.get.mockResolvedValueOnce({ data: mockInvites });

    const result = await getInviteData(false);

    expect(mockedAxios.get).toHaveBeenCalledWith(
      "https://api.example.com/api/v1/user/invitation",
      { headers: { Authorization: "Bearer access-token" } },
    );
    expect(result).toEqual(mockInvites);
  });

  it("delegates errors to handleAccessTokenError and retries with isRetry=true", async () => {
    const error = new Error("401");
    mockedAxios.get
      .mockRejectedValueOnce(error)
      .mockResolvedValueOnce({ data: mockInvites });

    mockedHandleAccessTokenError.mockImplementationOnce(
      async (_err, _isRetry, retry) => await retry(),
    );

    const result = await getInviteData();

    expect(mockedHandleAccessTokenError).toHaveBeenCalledWith(
      error,
      false,
      expect.any(Function),
    );
    expect(mockedAxios.get).toHaveBeenCalledTimes(2);
    expect(result).toEqual(mockInvites);
  });

  it("passes isRetry=true to handleAccessTokenError when already retrying", async () => {
    const error = new Error("401");
    mockedAxios.get.mockRejectedValueOnce(error);
    mockedHandleAccessTokenError.mockRejectedValueOnce(error);

    await expect(getInviteData(true)).rejects.toThrow("401");

    expect(mockedHandleAccessTokenError).toHaveBeenCalledWith(
      error,
      true,
      expect.any(Function),
    );
  });
});
