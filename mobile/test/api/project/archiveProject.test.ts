import axios from "axios";

import { archiveProject } from "@/api/project/project-func";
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

// ─── Tests ────────────────────────────────────────────────────────────────────

describe("archiveProject", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedGetAccessToken.mockReturnValue("access-token");
    mockedAxios.put.mockResolvedValue({});
  });

  it("calls PUT /api/v1/project/:p_id/archive with archive boolean and Bearer token", async () => {
    const result = await archiveProject(false, { p_id: 6, archive: true });

    expect(mockedAxios.put).toHaveBeenCalledWith(
      "https://api.example.com/api/v1/project/6/archive",
      { archive: true },
      { headers: { Authorization: "Bearer access-token" } },
    );
    expect(result).toBeUndefined();
  });

  it("supports unarchiving with archive=false", async () => {
    await archiveProject(false, { p_id: 6, archive: false });

    expect(mockedAxios.put).toHaveBeenCalledWith(
      "https://api.example.com/api/v1/project/6/archive",
      { archive: false },
      { headers: { Authorization: "Bearer access-token" } },
    );
  });

  it("delegates errors to handleAccessTokenError and retries with isRetry=true", async () => {
    const error = new Error("401");
    mockedAxios.put
      .mockRejectedValueOnce(error)
      .mockResolvedValueOnce({});

    mockedHandleAccessTokenError.mockImplementationOnce(
      async (_err, _isRetry, retry) => await retry(),
    );

    await archiveProject(false, { p_id: 6, archive: true });

    expect(mockedHandleAccessTokenError).toHaveBeenCalledWith(
      error,
      false,
      expect.any(Function),
    );
    expect(mockedAxios.put).toHaveBeenCalledTimes(2);
  });

  it("passes isRetry=true to handleAccessTokenError when already retrying", async () => {
    const error = new Error("401");
    mockedAxios.put.mockRejectedValueOnce(error);
    mockedHandleAccessTokenError.mockRejectedValueOnce(error);

    await expect(
      archiveProject(true, { p_id: 6, archive: true }),
    ).rejects.toThrow("401");

    expect(mockedHandleAccessTokenError).toHaveBeenCalledWith(
      error,
      true,
      expect.any(Function),
    );
  });
});
