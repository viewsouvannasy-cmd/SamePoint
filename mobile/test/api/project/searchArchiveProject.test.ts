import axios from "axios";

import { searchArchiveProject } from "@/api/project/project-func";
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

const mockArchiveList = {
  ok: true,
  msg: "Success",
  data: [
    {
      p_id: 2,
      project_name: "Legacy App",
      describe: "Archived app",
      is_owner: true,
      member_seeds: ["seed1"],
      new_task: { count: 0, data: [] },
      in_review: { count: 0, data: [] },
      approved: { count: 2, data: [] },
    },
  ],
};

// ─── Tests ────────────────────────────────────────────────────────────────────

describe("searchArchiveProject", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedGetAccessToken.mockReturnValue("access-token");
    mockedAxios.post.mockResolvedValue({ data: mockArchiveList });
  });

  it("calls POST /api/v1/project/archive/search with search body and Bearer token", async () => {
    const result = await searchArchiveProject(false, { search: "Legacy" });

    expect(mockedAxios.post).toHaveBeenCalledWith(
      "https://api.example.com/api/v1/project/archive/search",
      { search: "Legacy" },
      { headers: { Authorization: "Bearer access-token" } },
    );
    expect(result).toEqual(mockArchiveList);
  });

  it("delegates errors to handleAccessTokenError and retries via callback", async () => {
    const error = new Error("401");
    mockedAxios.post
      .mockRejectedValueOnce(error)
      .mockResolvedValueOnce({ data: mockArchiveList });

    mockedHandleAccessTokenError.mockImplementationOnce(
      async (_err, _isRetry, retry) => await retry(),
    );

    const result = await searchArchiveProject(false, { search: "Legacy" });

    expect(mockedHandleAccessTokenError).toHaveBeenCalledWith(
      error,
      false,
      expect.any(Function),
    );
    expect(mockedAxios.post).toHaveBeenCalledTimes(2);
    expect(result).toEqual(mockArchiveList);
  });

  it("passes isRetry=true to handleAccessTokenError when already retrying", async () => {
    const error = new Error("401");
    mockedAxios.post.mockRejectedValueOnce(error);
    mockedHandleAccessTokenError.mockRejectedValueOnce(error);

    await expect(
      searchArchiveProject(true, { search: "Legacy" }),
    ).rejects.toThrow("401");

    expect(mockedHandleAccessTokenError).toHaveBeenCalledWith(
      error,
      true,
      expect.any(Function),
    );
  });
});
