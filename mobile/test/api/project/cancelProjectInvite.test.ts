import axios from "axios";

import { cancelProjectInvite } from "@/api/project/project-func";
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

describe("cancelProjectInvite", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedGetAccessToken.mockReturnValue("access-token");
    mockedAxios.delete.mockResolvedValue({});
  });

  it("calls DELETE /api/v1/project/:p_id/invitation/:inbox_id with a Bearer token", async () => {
    const result = await cancelProjectInvite(false, { p_id: 9, inbox_id: 4 });

    expect(mockedAxios.delete).toHaveBeenCalledWith(
      "https://api.example.com/api/v1/project/9/invitation/4",
      { headers: { Authorization: "Bearer access-token" } },
    );
    expect(result).toBeUndefined();
  });

  it("uses null token when no access token is stored", async () => {
    mockedGetAccessToken.mockReturnValue(null);

    await cancelProjectInvite(false, { p_id: 9, inbox_id: 4 });

    expect(mockedAxios.delete).toHaveBeenCalledWith(
      "https://api.example.com/api/v1/project/9/invitation/4",
      { headers: { Authorization: "Bearer null" } },
    );
  });

  it("delegates errors to handleAccessTokenError and retries the same invite", async () => {
    const error = new Error("401");
    mockedAxios.delete.mockRejectedValueOnce(error).mockResolvedValueOnce({});
    mockedHandleAccessTokenError.mockImplementationOnce(
      async (_err, _isRetry, retry) => retry(),
    );

    await cancelProjectInvite(false, { p_id: 9, inbox_id: 4 });

    expect(mockedHandleAccessTokenError).toHaveBeenCalledWith(
      error,
      false,
      expect.any(Function),
    );
    expect(mockedAxios.delete).toHaveBeenNthCalledWith(
      2,
      "https://api.example.com/api/v1/project/9/invitation/4",
      { headers: { Authorization: "Bearer access-token" } },
    );
  });

  it("passes isRetry=true to handleAccessTokenError when already retrying", async () => {
    const error = new Error("401");
    mockedAxios.delete.mockRejectedValueOnce(error);
    mockedHandleAccessTokenError.mockRejectedValueOnce(error);

    await expect(
      cancelProjectInvite(true, { p_id: 9, inbox_id: 4 }),
    ).rejects.toThrow("401");

    expect(mockedHandleAccessTokenError).toHaveBeenCalledWith(
      error,
      true,
      expect.any(Function),
    );
  });
});
