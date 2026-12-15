// configs
import { connectDB } from "./configs/database.js";

import { getEnv } from "./utils/getEnv.js";

import { attactWebSocketServer } from "./ws/ws-server.js";
import http from "http";

import app from "./app.js";

const server = async () => {
  try {
    await connectDB();
    const server = http.createServer(app);
    attactWebSocketServer(server);
    const port = getEnv("PORT");

    server.listen(port, () => {
      console.log(`ENV = ${getEnv("NODE_ENV")}`);
      console.log(`Server is live on port:${port}`);
      console.log(`WebSocket server is live on ${getEnv("WS_URL")}${port}/ws`);
    });
  } catch (error) {
    console.log("Server error", error);
  }
};

server();
