import axios from "axios";

import { searchMembers } from "@/api/project/member/member-func";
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

const mockMembers = {
  ok: true,
  msg: "Success",
  data: [
    {
      m_id: 2,
      user_name: "Bob",
      avatar_seed: "seed_bob",
      profile_url: null,
      position: "Developer",
    },
  ],
};

// ─── Tests ────────────────────────────────────────────────────────────────────

describe("searchMembers", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedGetAccessToken.mockReturnValue("access-token");
    mockedAxios.post.mockResolvedValue({ data: mockMembers });
  });

  it("calls POST /api/v1/project/:p_id/member/search with search body and Bearer token", async () => {
    const result = await searchMembers(false, { p_id: 4, search: "Bob" });

    expect(mockedAxios.post).toHaveBeenCalledWith(
      "https://api.example.com/api/v1/project/4/member/search",
      { search: "Bob" },
      { headers: { Authorization: "Bearer access-token" } },
    );
    expect(result).toEqual(mockMembers);
  });

  it("delegates errors to handleAccessTokenError and retries with isRetry=true", async () => {
    const error = new Error("401");
    mockedAxios.post
      .mockRejectedValueOnce(error)
      .mockResolvedValueOnce({ data: mockMembers });

    mockedHandleAccessTokenError.mockImplementationOnce(
      async (_err, _isRetry, retry) => await retry(),
    );

    const result = await searchMembers(false, { p_id: 4, search: "Bob" });

    expect(mockedHandleAccessTokenError).toHaveBeenCalledWith(
      error,
      false,
      expect.any(Function),
    );
    expect(mockedAxios.post).toHaveBeenCalledTimes(2);
    expect(result).toEqual(mockMembers);
  });

  it("passes isRetry=true to handleAccessTokenError when already retrying", async () => {
    const error = new Error("401");
    mockedAxios.post.mockRejectedValueOnce(error);
    mockedHandleAccessTokenError.mockRejectedValueOnce(error);

    await expect(
      searchMembers(true, { p_id: 4, search: "Bob" }),
    ).rejects.toThrow("401");

    expect(mockedHandleAccessTokenError).toHaveBeenCalledWith(
      error,
      true,
      expect.any(Function),
    );
  });
});
