import axios from "axios";

import { switchPinProject } from "@/api/project/project-func";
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

describe("switchPinProject", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedGetAccessToken.mockReturnValue("access-token");
    mockedAxios.put.mockResolvedValue({});
  });

  it("calls PUT /api/v1/project/:p_id/pin with the current pin status", async () => {
    const result = await switchPinProject(false, {
      p_id: 9,
      current_pin_status: false,
    });

    expect(mockedAxios.put).toHaveBeenCalledWith(
      "https://api.example.com/api/v1/project/9/pin",
      { current_pin_status: false },
      { headers: { Authorization: "Bearer access-token" } },
    );
    expect(result).toBeUndefined();
  });

  it("sends current_pin_status true when the project is already pinned", async () => {
    await switchPinProject(false, { p_id: 9, current_pin_status: true });

    expect(mockedAxios.put).toHaveBeenCalledWith(
      "https://api.example.com/api/v1/project/9/pin",
      { current_pin_status: true },
      { headers: { Authorization: "Bearer access-token" } },
    );
  });

  it("uses null token when no access token is stored", async () => {
    mockedGetAccessToken.mockReturnValue(null);

    await switchPinProject(false, { p_id: 9, current_pin_status: false });

    expect(mockedAxios.put).toHaveBeenCalledWith(
      "https://api.example.com/api/v1/project/9/pin",
      { current_pin_status: false },
      { headers: { Authorization: "Bearer null" } },
    );
  });

  it("delegates errors to handleAccessTokenError and retries the same pin status", async () => {
    const error = new Error("401");
    mockedAxios.put.mockRejectedValueOnce(error).mockResolvedValueOnce({});
    mockedHandleAccessTokenError.mockImplementationOnce(
      async (_err, _isRetry, retry) => retry(),
    );

    await switchPinProject(false, { p_id: 9, current_pin_status: true });

    expect(mockedHandleAccessTokenError).toHaveBeenCalledWith(
      error,
      false,
      expect.any(Function),
    );
    expect(mockedAxios.put).toHaveBeenNthCalledWith(
      2,
      "https://api.example.com/api/v1/project/9/pin",
      { current_pin_status: true },
      { headers: { Authorization: "Bearer access-token" } },
    );
  });

  it("passes isRetry=true to handleAccessTokenError when already retrying", async () => {
    const error = new Error("401");
    mockedAxios.put.mockRejectedValueOnce(error);
    mockedHandleAccessTokenError.mockRejectedValueOnce(error);

    await expect(
      switchPinProject(true, { p_id: 9, current_pin_status: false }),
    ).rejects.toThrow("401");

    expect(mockedHandleAccessTokenError).toHaveBeenCalledWith(
      error,
      true,
      expect.any(Function),
    );
  });
});
