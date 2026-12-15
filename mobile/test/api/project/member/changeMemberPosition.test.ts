import axios, { isAxiosError } from "axios";

import { changeMemberPosition } from "@/api/project/member/member-func";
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

const payload = { p_id: 4, m_id: 9, new_position: "Tech Lead" };

// ─── Tests ────────────────────────────────────────────────────────────────────

describe("changeMemberPosition", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedGetAccessToken.mockReturnValue("access-token");
    mockedAxios.put.mockResolvedValue({});
    mockedIsAxiosError.mockReturnValue(false);
  });

  it("calls PUT /api/v1/project/:p_id/member/:m_id/position with new_position and Bearer token", async () => {
    const result = await changeMemberPosition(false, payload);

    expect(mockedAxios.put).toHaveBeenCalledWith(
      "https://api.example.com/api/v1/project/4/member/9/position",
      { new_position: "Tech Lead" },
      { headers: { Authorization: "Bearer access-token" } },
    );
    expect(result).toBeUndefined();
  });

  it("rethrows 400 axios errors directly without calling handleAccessTokenError", async () => {
    const error = { response: { status: 400 }, status: 400 };
    mockedAxios.put.mockRejectedValueOnce(error);
    mockedIsAxiosError.mockReturnValueOnce(true);

    await expect(changeMemberPosition(false, payload)).rejects.toEqual(error);

    expect(mockedHandleAccessTokenError).not.toHaveBeenCalled();
  });

  it("delegates non-400 errors to handleAccessTokenError and retries with isRetry=true", async () => {
    const error = { response: { status: 401 }, status: 401 };
    mockedAxios.put.mockRejectedValueOnce(error).mockResolvedValueOnce({});
    mockedIsAxiosError.mockReturnValueOnce(true);
    mockedHandleAccessTokenError.mockImplementationOnce(
      async (_err, _isRetry, retry) => await retry(),
    );

    await changeMemberPosition(false, payload);

    expect(mockedHandleAccessTokenError).toHaveBeenCalledWith(
      error,
      false,
      expect.any(Function),
    );
    expect(mockedAxios.put).toHaveBeenCalledTimes(2);
  });

  it("passes isRetry=true to handleAccessTokenError when already retrying", async () => {
    const error = new Error("network error");
    mockedAxios.put.mockRejectedValueOnce(error);
    mockedHandleAccessTokenError.mockRejectedValueOnce(error);

    await expect(changeMemberPosition(true, payload)).rejects.toThrow(
      "network error",
    );

    expect(mockedHandleAccessTokenError).toHaveBeenCalledWith(
      error,
      true,
      expect.any(Function),
    );
  });
});
