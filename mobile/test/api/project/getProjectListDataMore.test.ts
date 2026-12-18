import axios from "axios";

import { getProjectListDataMore } from "@/api/project/project-func";
import { getAccessToken } from "@/store/token/accessToken";
import { handleAccessTokenError } from "@/utils/handleError";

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

const mockProjectList = {
  ok: true,
  msg: "Get project list more success",
  data: [
    {
      p_id: 6,
      project_name: "Next page",
      describe: "later projects",
      is_pin: true,
      member_seeds: [{ avatar_seed: "seed-1", profile_url: null }],
      new_task: { count: 1, data: [] },
      in_review: { count: 0, data: [] },
      approved: { count: 0, data: [] },
    },
  ],
};

describe("getProjectListDataMore", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedGetAccessToken.mockReturnValue("access-token");
    mockedAxios.post.mockResolvedValue({ data: mockProjectList });
  });

  it("posts the start offset with a Bearer token", async () => {
    await getProjectListDataMore(false, { start: 6 });

    expect(mockedAxios.post).toHaveBeenCalledWith(
      "https://api.example.com/api/v1/project/more",
      { start: 6 },
      { headers: { Authorization: "Bearer access-token" } },
    );
  });

  it("returns the response data on success", async () => {
    const result = await getProjectListDataMore(false, { start: 6 });

    expect(result).toEqual(mockProjectList);
  });

  it("uses null token when no access token is stored", async () => {
    mockedGetAccessToken.mockReturnValue(null);

    await getProjectListDataMore(false, { start: 11 });

    expect(mockedAxios.post).toHaveBeenCalledWith(
      "https://api.example.com/api/v1/project/more",
      { start: 11 },
      { headers: { Authorization: "Bearer null" } },
    );
  });

  it("delegates errors to handleAccessTokenError and retries with the same start", async () => {
    const error = new Error("401");
    mockedAxios.post
      .mockRejectedValueOnce(error)
      .mockResolvedValueOnce({ data: mockProjectList });
    mockedHandleAccessTokenError.mockImplementationOnce(
      async (_err, _isRetry, retry) => retry(),
    );

    const result = await getProjectListDataMore(false, { start: 6 });

    expect(mockedHandleAccessTokenError).toHaveBeenCalledWith(
      error,
      false,
      expect.any(Function),
    );
    expect(mockedAxios.post).toHaveBeenNthCalledWith(
      2,
      "https://api.example.com/api/v1/project/more",
      { start: 6 },
      { headers: { Authorization: "Bearer access-token" } },
    );
    expect(result).toEqual(mockProjectList);
  });

  it("passes isRetry=true to handleAccessTokenError when already retrying", async () => {
    const error = new Error("401");
    mockedAxios.post.mockRejectedValueOnce(error);
    mockedHandleAccessTokenError.mockRejectedValueOnce(error);

    await expect(getProjectListDataMore(true, { start: 6 })).rejects.toThrow(
      "401",
    );

    expect(mockedHandleAccessTokenError).toHaveBeenCalledWith(
      error,
      true,
      expect.any(Function),
    );
  });
});
