import axios from "axios";

import { searchUserToJoinProject } from "@/api/project/project-func";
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

const mockUsers = {
  ok: true,
  msg: "Success",
  data: [
    {
      user_id: 2,
      user_name: "Bob",
      user_email: "bob@example.com",
      avatar_seed: "seed_bob",
      profile_url: null,
    },
  ],
};

// ─── Tests ────────────────────────────────────────────────────────────────────

describe("searchUserToJoinProject", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedGetAccessToken.mockReturnValue("access-token");
    mockedAxios.post.mockResolvedValue({ data: mockUsers });
  });

  it("returns empty data without calling API when p_id is undefined", async () => {
    const result = await searchUserToJoinProject(false, {
      p_id: undefined,
      search: "Bob",
    });

    expect(mockedAxios.post).not.toHaveBeenCalled();
    expect(mockedGetAccessToken).not.toHaveBeenCalled();
    expect(result).toEqual({ ok: true, msg: "success", data: [] });
  });

  it("returns empty data without calling API when search is empty", async () => {
    const result = await searchUserToJoinProject(false, {
      p_id: 4,
      search: "",
    });

    expect(mockedAxios.post).not.toHaveBeenCalled();
    expect(mockedGetAccessToken).not.toHaveBeenCalled();
    expect(result).toEqual({ ok: true, msg: "success", data: [] });
  });

  it("calls POST /api/v1/project/:p_id/search with search body and Bearer token", async () => {
    const result = await searchUserToJoinProject(false, {
      p_id: 4,
      search: "Bob",
    });

    expect(mockedAxios.post).toHaveBeenCalledWith(
      "https://api.example.com/api/v1/project/4/search",
      { search: "Bob" },
      { headers: { Authorization: "Bearer access-token" } },
    );
    expect(result).toEqual(mockUsers);
  });

  it("delegates errors to handleAccessTokenError and retries with isRetry=true", async () => {
    const error = new Error("401");
    mockedAxios.post
      .mockRejectedValueOnce(error)
      .mockResolvedValueOnce({ data: mockUsers });

    mockedHandleAccessTokenError.mockImplementationOnce(
      async (_err, _isRetry, retry) => await retry(),
    );

    const result = await searchUserToJoinProject(false, {
      p_id: 4,
      search: "Bob",
    });

    expect(mockedHandleAccessTokenError).toHaveBeenCalledWith(
      error,
      false,
      expect.any(Function),
    );
    expect(mockedAxios.post).toHaveBeenCalledTimes(2);
    expect(result).toEqual(mockUsers);
  });

  it("passes isRetry=true to handleAccessTokenError when already retrying", async () => {
    const error = new Error("401");
    mockedAxios.post.mockRejectedValueOnce(error);
    mockedHandleAccessTokenError.mockRejectedValueOnce(error);

    await expect(
      searchUserToJoinProject(true, { p_id: 4, search: "Bob" }),
    ).rejects.toThrow("401");

    expect(mockedHandleAccessTokenError).toHaveBeenCalledWith(
      error,
      true,
      expect.any(Function),
    );
  });
});
