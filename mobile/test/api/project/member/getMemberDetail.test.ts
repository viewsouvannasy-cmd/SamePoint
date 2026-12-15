import axios from "axios";

import { getMemberDetail } from "@/api/project/member/member-func";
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
const mockedGetAccessToken = jest.mocked(getAccessToken);
const mockedHandleAccessTokenError = jest.mocked(handleAccessTokenError);

// ─── Fixtures ─────────────────────────────────────────────────────────────────

const mockMemberDetail = {
  ok: true,
  msg: "Success",
  data: [
    {
      m_id: 9,
      user_name: "Alice",
      avatar_seed: "seed123",
      profile_url: null,
      position: "Frontend Developer",
      create_at: "2026-01-01T00:00:00.000Z",
    },
  ],
};

// ─── Tests ────────────────────────────────────────────────────────────────────

describe("getMemberDetail", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedGetAccessToken.mockReturnValue("access-token");
    mockedAxios.get.mockResolvedValue({ data: mockMemberDetail });
  });

  it("calls GET /api/v1/project/:p_id/member/:m_id with Bearer token and returns data", async () => {
    const result = await getMemberDetail(false, { p_id: 4, m_id: 9 });

    expect(mockedAxios.get).toHaveBeenCalledWith(
      "https://api.example.com/api/v1/project/4/member/9",
      { headers: { Authorization: "Bearer access-token" } },
    );
    expect(result).toEqual(mockMemberDetail);
  });

  it("delegates errors to handleAccessTokenError and retries with isRetry=true", async () => {
    const error = new Error("401");
    mockedAxios.get
      .mockRejectedValueOnce(error)
      .mockResolvedValueOnce({ data: mockMemberDetail });

    mockedHandleAccessTokenError.mockImplementationOnce(
      async (_err, _isRetry, retry) => await retry(),
    );

    const result = await getMemberDetail(false, { p_id: 4, m_id: 9 });

    expect(mockedHandleAccessTokenError).toHaveBeenCalledWith(
      error,
      false,
      expect.any(Function),
    );
    expect(mockedAxios.get).toHaveBeenCalledTimes(2);
    expect(result).toEqual(mockMemberDetail);
  });

  it("passes isRetry=true to handleAccessTokenError when already retrying", async () => {
    const error = new Error("401");
    mockedAxios.get.mockRejectedValueOnce(error);
    mockedHandleAccessTokenError.mockRejectedValueOnce(error);

    await expect(
      getMemberDetail(true, { p_id: 4, m_id: 9 }),
    ).rejects.toThrow("401");

    expect(mockedHandleAccessTokenError).toHaveBeenCalledWith(
      error,
      true,
      expect.any(Function),
    );
  });
});
