import { WebSocket, WebSocketServer } from "ws";
import { Server } from "http";
import jwt, { JwtPayload } from "jsonwebtoken";

// utils
import { getEnv } from "../utils/getEnv.js";

// type
import type { ProjectChats } from "../types/query.js";

interface ClientSocket extends WebSocket {
  user: { user_id: number };
  isAlive: boolean;
  rooms: Set<string>;
}

type TypingMessage = Omit<
  ProjectChats,
  "mc_id" | "content" | "type" | "create_at"
>;

interface SocketPaylaod {
  type: "message" | "typing";
  data: ProjectChats | TypingMessage;
}

let wss: WebSocketServer;

const rooms = new Map<string, Set<ClientSocket>>();

export function broadcastToRoom(roomId: string, payload: SocketPaylaod) {
  const room = rooms.get(roomId);
  if (!wss || !room) return;

  for (const client of room) {
    if (client.readyState !== WebSocket.OPEN) {
      continue;
    }

    client.send(JSON.stringify(payload));
  }
}

// ========= handle room ======== //

function joinRoom(socket: ClientSocket, roomId: string) {
  // check roomId have in the rooms or not
  // if not add roomId to it
  if (!rooms.has(roomId)) {
    rooms.set(roomId, new Set());
  }

  // add client to the room of that roomId
  rooms.get(roomId)?.add(socket);

  // add roomId to client rooms to tell how many
  // rooms that client in
  socket.rooms.add(roomId);
}

function leaveRoom(socket: ClientSocket, roomId: string) {
  const room = rooms.get(roomId);

  if (!room) {
    return;
  }

  // delete client from the room
  room.delete(socket);

  //  delete the room from the client rooms
  socket.rooms.delete(roomId);

  // delete the rooms whene no have any clients
  if (room.size === 0) {
    rooms.delete(roomId);
  }
}

export function attactWebSocketServer(server: Server) {
  wss = new WebSocketServer({
    noServer: true,
    maxPayload: 1024 * 1024,
  });

  //   valid user when upgrade protocol
  server.on("upgrade", async (req, socket, head) => {
    const onError = (err: Error) => console.error(err);
    socket.on("error", onError);

    try {
      const authHeader = req.headers["authorization"];

      if (!authHeader) {
        throw new Error("missing token");
      }

      const [scheme, token] = authHeader.split(" ");

      if (scheme !== "Bearer" || !token) {
        throw new Error("Invalid Authorization Header");
      }

      const user = jwt.verify(
        token,
        getEnv("ACCESS_TOKEN_SECRET"),
      ) as JwtPayload;

      socket.removeListener("error", onError);
      wss.handleUpgrade(req, socket, head, (ws) => {
        wss.emit("connection", ws, user);
      });
    } catch (error) {
      console.log(error);
      socket.write("HTTP/1.1 401 Unauthorized\r\n\r\n");
      socket.destroy();
    }
  });

  wss.on("connection", (socket: ClientSocket, user: JwtPayload) => {
    socket.user = { user_id: user.user_id };
    socket.isAlive = true;
    socket.rooms = new Set();

    socket.on("message", (rawData) => {
      let msg: {
        roomId: string;
        type: "join-room" | "leave-room" | "typing";
        data: TypingMessage;
      };

      // parse json and check data is json format
      try {
        msg = JSON.parse(rawData.toString());
      } catch {
        console.log("run");
        socket.send(JSON.stringify({ ok: false, msg: "Invalid Json" }));
        return;
      }

      //   check requried property
      if (!("type" in msg) || !("roomId" in msg)) {
        socket.send(JSON.stringify({ ok: false, msg: "Invalid Json" }));
        return;
      }

      const { roomId, type, data } = msg;

      //   check type is correct requried
      if (type !== "join-room" && type !== "leave-room" && type !== "typing") {
        socket.send(JSON.stringify({ ok: false, msg: "Invalid type" }));
        return;
      }
      if (typeof roomId !== "string") {
        return;
      }

      if (type === "join-room") {
        joinRoom(socket, roomId);
        return;
      }

      if (type === "leave-room") {
        leaveRoom(socket, roomId);
        return;
      }

      if (type === "typing") {
        console.log("run typing");
        broadcastToRoom(roomId, { type, data });
        return;
      }
    });

    socket.on("pong", () => {
      socket.isAlive = true;
    });

    socket.on("error", (error) => {
      console.error("WebSocket error:", error);
    });

    socket.on("close", () => {
      // leave all the room when disconnect
      for (const roomId of socket.rooms) {
        leaveRoom(socket, roomId);
      }
    });
  });

  const interval = setInterval(() => {
    wss.clients.forEach((client) => {
      const c = client as ClientSocket;
      if (c.isAlive === false) {
        return c.terminate();
      }

      c.isAlive = false;
      c.ping();
    });
  }, 30000);

  wss.on("close", () => {
    clearInterval(interval);
  });
}
