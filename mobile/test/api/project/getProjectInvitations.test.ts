import axios from "axios";

import { getProjectInvitations } from "@/api/project/project-func";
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

const mockInvitations = {
  ok: true,
  msg: "Get project invites success",
  data: [
    {
      inbox_id: 4,
      to_user_name: "Ada",
      to_user_avatar_seed: "seed-ada",
      to_user_profile_url: null,
      position: "Designer",
      status: "pending" as const,
      create_at: new Date("2026-12-18T00:00:00.000Z"),
    },
  ],
};

describe("getProjectInvitations", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedGetAccessToken.mockReturnValue("access-token");
    mockedAxios.get.mockResolvedValue({ data: mockInvitations });
  });

  it("calls GET /api/v1/project/:p_id/invitations with a Bearer token", async () => {
    const result = await getProjectInvitations(false, { p_id: 9 });

    expect(mockedAxios.get).toHaveBeenCalledWith(
      "https://api.example.com/api/v1/project/9/invitations",
      { headers: { Authorization: "Bearer access-token" } },
    );
    expect(result).toEqual(mockInvitations);
  });

  it("uses null token when no access token is stored", async () => {
    mockedGetAccessToken.mockReturnValue(null);

    await getProjectInvitations(false, { p_id: 9 });

    expect(mockedAxios.get).toHaveBeenCalledWith(
      "https://api.example.com/api/v1/project/9/invitations",
      { headers: { Authorization: "Bearer null" } },
    );
  });

  it("delegates errors to handleAccessTokenError and retries the same project", async () => {
    const error = new Error("401");
    mockedAxios.get
      .mockRejectedValueOnce(error)
      .mockResolvedValueOnce({ data: mockInvitations });
    mockedHandleAccessTokenError.mockImplementationOnce(
      async (_err, _isRetry, retry) => retry(),
    );

    const result = await getProjectInvitations(false, { p_id: 9 });

    expect(mockedHandleAccessTokenError).toHaveBeenCalledWith(
      error,
      false,
      expect.any(Function),
    );
    expect(mockedAxios.get).toHaveBeenNthCalledWith(
      2,
      "https://api.example.com/api/v1/project/9/invitations",
      { headers: { Authorization: "Bearer access-token" } },
    );
    expect(result).toEqual(mockInvitations);
  });

  it("passes isRetry=true to handleAccessTokenError when already retrying", async () => {
    const error = new Error("401");
    mockedAxios.get.mockRejectedValueOnce(error);
    mockedHandleAccessTokenError.mockRejectedValueOnce(error);

    await expect(getProjectInvitations(true, { p_id: 9 })).rejects.toThrow(
      "401",
    );

    expect(mockedHandleAccessTokenError).toHaveBeenCalledWith(
      error,
      true,
      expect.any(Function),
    );
  });
});
