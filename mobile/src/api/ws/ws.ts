import { WS_URL } from "@/config/env";

import { fetchRefreshToken } from "../refresh-token";

import { getAccessToken } from "@/store/token/accessToken";

type RNWebSocketConstructor = new (
  url: string,
  protocols?: string | string[] | null,
  options?: { headers: Record<string, string> },
) => WebSocket;

const RNWebSocket = WebSocket as unknown as RNWebSocketConstructor;

async function connectWebSocket() {
  let accessToken = getAccessToken();

  if (!accessToken) {
    await fetchRefreshToken();
    accessToken = getAccessToken();
  }

  const socket = new RNWebSocket(WS_URL, null, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  socket.addEventListener("open", () => {
    console.log("connected");
  });

  socket.addEventListener("error", (error) => {
    console.error("WebSocket error:", error);
  });

  // Connection closed
  socket.addEventListener("close", (event) => {
    console.log("Disconnected", event.code, event.reason);
  });

  return socket;
}

export default connectWebSocket;
