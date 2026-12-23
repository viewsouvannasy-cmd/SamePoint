import axios from "axios";

import { getProjectDetailAndCurrentMemberInfo } from "@/api/project/project-func";
import { getAccessToken } from "@/store/token/accessToken";
import { handleAccessTokenError } from "@/utils/handleError";
import type { ResProjectDetailAndCurrentMemberInfo } from "@/types/response";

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

const mockProjectDetail: ResProjectDetailAndCurrentMemberInfo = {
  ok: true,
  msg: "Success",
  data: [
    {
      member: {
        m_id: 1,
        user_name: "Alice",
        avatar_seed: "seed123",
        profile_url: null,
        is_owner: true,
        is_archive_project: false,
        is_pin: false,
        position: "Owner",
      },
      project: {
        p_id: 3,
        project_name: "SamePoint",
        describe: "Project detail",
        member_seeds: [],
      },
    },
  ],
};

// ─── Tests ────────────────────────────────────────────────────────────────────

describe("getProjectDetailAndCurrentMemberInfo", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedGetAccessToken.mockReturnValue("access-token");
    mockedAxios.get.mockResolvedValue({ data: mockProjectDetail });
  });

  it("calls GET /api/v1/project/:p_id/detail with Bearer token and returns data", async () => {
    const result = await getProjectDetailAndCurrentMemberInfo(false, {
      p_id: 3,
    });

    expect(mockedAxios.get).toHaveBeenCalledWith(
      "https://api.example.com/api/v1/project/3/detail",
      { headers: { Authorization: "Bearer access-token" } },
    );
    expect(result).toEqual(mockProjectDetail);
  });

  it("delegates errors to handleAccessTokenError and retries with isRetry=true", async () => {
    const error = new Error("401");
    mockedAxios.get
      .mockRejectedValueOnce(error)
      .mockResolvedValueOnce({ data: mockProjectDetail });

    mockedHandleAccessTokenError.mockImplementationOnce(
      async (_err, _isRetry, retry) => await retry(),
    );

    const result = await getProjectDetailAndCurrentMemberInfo(false, {
      p_id: 3,
    });

    expect(mockedHandleAccessTokenError).toHaveBeenCalledWith(
      error,
      false,
      expect.any(Function),
    );
    expect(mockedAxios.get).toHaveBeenCalledTimes(2);
    expect(result).toEqual(mockProjectDetail);
  });

  it("passes isRetry=true to handleAccessTokenError when already retrying", async () => {
    const error = new Error("401");
    mockedAxios.get.mockRejectedValueOnce(error);
    mockedHandleAccessTokenError.mockRejectedValueOnce(error);

    await expect(
      getProjectDetailAndCurrentMemberInfo(true, { p_id: 3 }),
    ).rejects.toThrow("401");

    expect(mockedHandleAccessTokenError).toHaveBeenCalledWith(
      error,
      true,
      expect.any(Function),
    );
  });
});
