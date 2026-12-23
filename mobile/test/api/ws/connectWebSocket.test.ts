jest.mock("@/config/env", () => ({
  WS_URL: "wss://ws.example.com",
}));

jest.mock("@/api/refresh-token", () => ({
  fetchRefreshToken: jest.fn(),
}));

jest.mock("@/store/token/accessToken", () => ({
  getAccessToken: jest.fn(),
}));

jest.mock("@/utils/handleError", () => ({
  handleAccessTokenError: jest.fn(),
}));

class FakeWebSocket {
  static instances: FakeWebSocket[] = [];

  addEventListener = jest.fn();

  constructor(
    public url: string,
    public protocols: string | string[] | null,
    public options?: { headers: Record<string, string> },
  ) {
    FakeWebSocket.instances.push(this);
  }
}

function loadConnectWebSocket() {
  jest.resetModules();
  FakeWebSocket.instances = [];
  globalThis.WebSocket = FakeWebSocket as unknown as typeof WebSocket;

  return {
    connectWebSocket: require("@/api/ws/ws").default as (
      isRetry?: boolean,
    ) => Promise<FakeWebSocket>,
    getAccessToken: require("@/store/token/accessToken")
      .getAccessToken as jest.Mock,
    fetchRefreshToken: require("@/api/refresh-token")
      .fetchRefreshToken as jest.Mock,
    handleAccessTokenError: require("@/utils/handleError")
      .handleAccessTokenError as jest.Mock,
  };
}

describe("connectWebSocket", () => {
  let logSpy: jest.SpiedFunction<typeof console.log>;
  let errorSpy: jest.SpiedFunction<typeof console.error>;

  beforeEach(() => {
    logSpy = jest.spyOn(console, "log").mockImplementation(() => {});
    errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    logSpy.mockRestore();
    errorSpy.mockRestore();
  });

  it("opens a socket with the stored access token and skips refresh", async () => {
    const { connectWebSocket, getAccessToken, fetchRefreshToken } =
      loadConnectWebSocket();
    getAccessToken.mockReturnValue("access-token");

    const socket = await connectWebSocket();

    expect(fetchRefreshToken).not.toHaveBeenCalled();
    expect(socket.url).toBe("wss://ws.example.com");
    expect(socket.protocols).toBeNull();
    expect(socket.options).toEqual({
      headers: { Authorization: "Bearer access-token" },
    });
    expect(socket.addEventListener).toHaveBeenCalledWith(
      "open",
      expect.any(Function),
    );
    expect(socket.addEventListener).toHaveBeenCalledWith(
      "error",
      expect.any(Function),
    );
    expect(socket.addEventListener).toHaveBeenCalledWith(
      "close",
      expect.any(Function),
    );
  });

  it("refreshes the token when none is stored, then connects with the new token", async () => {
    const { connectWebSocket, getAccessToken, fetchRefreshToken } =
      loadConnectWebSocket();
    getAccessToken.mockReturnValueOnce(null).mockReturnValueOnce("fresh-token");
    fetchRefreshToken.mockResolvedValue(undefined);

    const socket = await connectWebSocket();

    expect(fetchRefreshToken).toHaveBeenCalledTimes(1);
    expect(getAccessToken).toHaveBeenCalledTimes(2);
    expect(socket.options).toEqual({
      headers: { Authorization: "Bearer fresh-token" },
    });
  });

  it("logs connection open, error, and close events", async () => {
    const { connectWebSocket, getAccessToken } = loadConnectWebSocket();
    getAccessToken.mockReturnValue("access-token");

    const socket = await connectWebSocket();
    const listener = (name: string) =>
      socket.addEventListener.mock.calls.find((call) => call[0] === name)?.[1];

    listener("open")?.();
    const socketError = new Event("error");
    listener("error")?.(socketError);
    listener("close")?.({ code: 1000, reason: "bye" });

    expect(logSpy).toHaveBeenCalledWith("connected");
    expect(errorSpy).toHaveBeenCalledWith("WebSocket error:", socketError);
    expect(logSpy).toHaveBeenCalledWith("Disconnected", 1000, "bye");
  });

  it("delegates thrown errors to handleAccessTokenError and retries once", async () => {
    const { connectWebSocket, getAccessToken, handleAccessTokenError } =
      loadConnectWebSocket();
    getAccessToken
      .mockImplementationOnce(() => {
        throw new Error("401");
      })
      .mockReturnValue("access-token");
    handleAccessTokenError.mockImplementationOnce(async (_err, isRetry, retry) => {
      expect(isRetry).toBe(false);
      return retry();
    });

    const socket = await connectWebSocket();

    expect(handleAccessTokenError).toHaveBeenCalledWith(
      expect.any(Error),
      false,
      expect.any(Function),
    );
    expect(socket.options).toEqual({
      headers: { Authorization: "Bearer access-token" },
    });
  });

  it("passes isRetry=true when the retry also fails", async () => {
    const { connectWebSocket, getAccessToken, handleAccessTokenError } =
      loadConnectWebSocket();
    const error = new Error("401");
    getAccessToken.mockImplementation(() => {
      throw error;
    });
    handleAccessTokenError
      .mockImplementationOnce(async (_err, isRetry, retry) => {
        expect(isRetry).toBe(false);
        return retry();
      })
      .mockImplementationOnce(async (_err, isRetry) => {
        expect(isRetry).toBe(true);
        throw error;
      });

    await expect(connectWebSocket()).rejects.toThrow("401");
    expect(handleAccessTokenError).toHaveBeenCalledTimes(2);
  });
});
