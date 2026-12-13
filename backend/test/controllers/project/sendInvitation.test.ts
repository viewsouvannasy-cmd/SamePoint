import { describe, expect, it, vi, beforeEach } from "vitest";
import type { NextFunction, Request, Response } from "express";

// --- Mocks ---

vi.mock("../../../src/controllers/project/project-query.js", () => ({
  isUserAlreadyGotInvite: vi.fn(),
  writeNewInvite: vi.fn(),
  getProjectName: vi.fn(),
}));

vi.mock("../../../src/utils/query/checkOwner.js", () => ({
  isProjectOwner: vi.fn(),
}));

vi.mock("../../../src/utils/query/findUser.js", () => ({
  findUserById: vi.fn(),
}));

vi.mock("../../../src/utils/push-notifications.js", () => ({
  pushExpoNotification: vi.fn(),
}));

// --- Imports (after mocks) ---

import {
  getProjectName,
  isUserAlreadyGotInvite,
  writeNewInvite,
} from "../../../src/controllers/project/project-query.js";
import { isProjectOwner } from "../../../src/utils/query/checkOwner.js";
import { findUserById } from "../../../src/utils/query/findUser.js";
import { pushExpoNotification } from "../../../src/utils/push-notifications.js";
import { sendInvitation } from "../../../src/controllers/project/project-controller.js";

// --- Helpers ---

const mockResponse = () => {
  const json = vi.fn();
  const status = vi.fn(() => ({ json }));
  return { res: { status } as unknown as Response, status, json };
};

const mockNext = () => vi.fn() as unknown as NextFunction;

const makeReq = (
  body: unknown,
  params: Record<string, string> = { p_id: "1" },
): Request => ({ body, params } as unknown as Request);

const mockOwner = [{ user_name: "Alice", is_owner: true }];

const mockFoundUser = [
  {
    refresh_token_mobile: "mob-token",
    refresh_token_web: "web-token",
    expo_push_token: null,
  },
];

const mockFoundUserWithPushToken = [
  {
    refresh_token_mobile: "mob-token",
    refresh_token_web: "web-token",
    expo_push_token: "ExponentPushToken[abc123]",
  },
];

// --- Tests ---

describe("sendInvitation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ── Validation ────────────────────────────────────────────────────────────

  describe("Validation", () => {
    it("returns 400 when user_id is missing", async () => {
      const req = makeReq(
        { position: "Developer", to_user_id: 2 },
        { p_id: "10" },
      );
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await sendInvitation(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(isProjectOwner).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });

    it("returns 400 when p_id param is invalid", async () => {
      const req = makeReq(
        { user_id: 1, position: "Developer", to_user_id: 2 },
        { p_id: "invalid" },
      );
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await sendInvitation(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(isProjectOwner).not.toHaveBeenCalled();
    });

    it("returns 400 when to_user_id is invalid", async () => {
      const req = makeReq(
        { user_id: 1, position: "Developer", to_user_id: 0 },
        { p_id: "10" },
      );
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await sendInvitation(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(isProjectOwner).not.toHaveBeenCalled();
    });

    it("returns 400 when position is missing", async () => {
      const req = makeReq({ user_id: 1, to_user_id: 2 }, { p_id: "10" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await sendInvitation(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Position is required",
        data: [],
      });
      expect(isProjectOwner).not.toHaveBeenCalled();
    });

    it("returns 400 when position is blank after trimming", async () => {
      const req = makeReq(
        { user_id: 1, position: "   ", to_user_id: 2 },
        { p_id: "10" },
      );
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await sendInvitation(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Position is required",
        data: [],
      });
      expect(isProjectOwner).not.toHaveBeenCalled();
    });

    it("returns 400 when position exceeds 100 characters", async () => {
      const req = makeReq(
        { user_id: 1, position: "a".repeat(101), to_user_id: 2 },
        { p_id: "10" },
      );
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await sendInvitation(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Position must be 100 characters or less",
        data: [],
      });
      expect(isProjectOwner).not.toHaveBeenCalled();
    });
  });

  // ── Authorization & Business Rules ────────────────────────────────────────

  describe("Authorization and validation checks", () => {
    it("returns 401 when sender has no matching member row", async () => {
      const req = makeReq(
        { user_id: 1, position: "Developer", to_user_id: 2 },
        { p_id: "15" },
      );
      const { res, status, json } = mockResponse();
      const next = mockNext();

      vi.mocked(isProjectOwner).mockResolvedValueOnce([]);

      await sendInvitation(req, res, next);

      expect(isProjectOwner).toHaveBeenCalledWith(1, 15);
      expect(status).toHaveBeenCalledWith(401);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "You are not be able to edit this project",
        data: [],
      });
      expect(findUserById).not.toHaveBeenCalled();
      expect(isUserAlreadyGotInvite).not.toHaveBeenCalled();
      expect(getProjectName).not.toHaveBeenCalled();
      expect(writeNewInvite).not.toHaveBeenCalled();
      expect(pushExpoNotification).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });

    it("returns 401 when sender is not the project owner", async () => {
      const req = makeReq(
        { user_id: 1, position: "Developer", to_user_id: 2 },
        { p_id: "15" },
      );
      const { res, status, json } = mockResponse();
      const next = mockNext();

      vi.mocked(isProjectOwner).mockResolvedValueOnce([
        { user_name: "Bob", is_owner: false },
      ]);

      await sendInvitation(req, res, next);

      expect(isProjectOwner).toHaveBeenCalledWith(1, 15);
      expect(status).toHaveBeenCalledWith(401);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "You are not be able to edit this project",
        data: [],
      });
      expect(findUserById).not.toHaveBeenCalled();
      expect(isUserAlreadyGotInvite).not.toHaveBeenCalled();
      expect(getProjectName).not.toHaveBeenCalled();
      expect(writeNewInvite).not.toHaveBeenCalled();
      expect(pushExpoNotification).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });

    it("returns 401 when target user does not exist", async () => {
      const req = makeReq(
        { user_id: 1, position: "Developer", to_user_id: 99 },
        { p_id: "15" },
      );
      const { res, status, json } = mockResponse();
      const next = mockNext();

      vi.mocked(isProjectOwner).mockResolvedValueOnce(mockOwner);
      vi.mocked(findUserById).mockResolvedValueOnce([]);

      await sendInvitation(req, res, next);

      expect(findUserById).toHaveBeenCalledWith(99);
      expect(status).toHaveBeenCalledWith(401);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid user id",
        data: [],
      });
      expect(isUserAlreadyGotInvite).not.toHaveBeenCalled();
      expect(getProjectName).not.toHaveBeenCalled();
      expect(writeNewInvite).not.toHaveBeenCalled();
      expect(pushExpoNotification).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });

    it("returns 401 when user tries to invite themselves", async () => {
      const req = makeReq(
        { user_id: 1, position: "Developer", to_user_id: 1 },
        { p_id: "15" },
      );
      const { res, status, json } = mockResponse();
      const next = mockNext();

      vi.mocked(isProjectOwner).mockResolvedValueOnce(mockOwner);
      vi.mocked(findUserById).mockResolvedValueOnce(mockFoundUser);

      await sendInvitation(req, res, next);

      expect(findUserById).toHaveBeenCalledWith(1);
      expect(status).toHaveBeenCalledWith(401);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid user id",
        data: [],
      });
      expect(isUserAlreadyGotInvite).not.toHaveBeenCalled();
      expect(getProjectName).not.toHaveBeenCalled();
      expect(writeNewInvite).not.toHaveBeenCalled();
      expect(pushExpoNotification).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });

    it("returns 400 when target user already has an invitation", async () => {
      const req = makeReq(
        { user_id: 1, position: "Developer", to_user_id: 2 },
        { p_id: "15" },
      );
      const { res, status, json } = mockResponse();
      const next = mockNext();

      vi.mocked(isProjectOwner).mockResolvedValueOnce(mockOwner);
      vi.mocked(findUserById).mockResolvedValueOnce(mockFoundUser);
      vi.mocked(isUserAlreadyGotInvite).mockResolvedValueOnce([
        { inbox_id: 77 },
      ]);

      await sendInvitation(req, res, next);

      expect(isUserAlreadyGotInvite).toHaveBeenCalledWith(15, 2);
      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "ALREADY_GOT_INVITATION",
        data: [],
      });
      expect(getProjectName).not.toHaveBeenCalled();
      expect(writeNewInvite).not.toHaveBeenCalled();
      expect(pushExpoNotification).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });
  });

  // ── Success Cases ─────────────────────────────────────────────────────────

  describe("Success", () => {
    it("creates invitation with trimmed position without push notification when expo_push_token is null", async () => {
      const req = makeReq(
        { user_id: 1, position: "  Backend Dev  ", to_user_id: 2 },
        { p_id: "30" },
      );
      const { res, status, json } = mockResponse();
      const next = mockNext();

      vi.mocked(isProjectOwner).mockResolvedValueOnce(mockOwner);
      vi.mocked(findUserById).mockResolvedValueOnce(mockFoundUser);
      vi.mocked(isUserAlreadyGotInvite).mockResolvedValueOnce([]);
      vi.mocked(getProjectName).mockResolvedValueOnce([
        { project_name: "Project Pegasus" },
      ]);
      vi.mocked(writeNewInvite).mockResolvedValueOnce();

      await sendInvitation(req, res, next);

      expect(isProjectOwner).toHaveBeenCalledWith(1, 30);
      expect(findUserById).toHaveBeenCalledWith(2);
      expect(isUserAlreadyGotInvite).toHaveBeenCalledWith(30, 2);
      expect(getProjectName).toHaveBeenCalledWith(30);
      expect(writeNewInvite).toHaveBeenCalledWith(30, 1, "Backend Dev", 2);
      expect(pushExpoNotification).not.toHaveBeenCalled();
      expect(status).toHaveBeenCalledWith(200);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Send invitation success",
        data: [],
      });
      expect(next).not.toHaveBeenCalled();
    });

    it("creates invitation and sends Expo push notification when expo_push_token exists", async () => {
      const req = makeReq(
        { user_id: 1, position: "  Backend Dev  ", to_user_id: 2 },
        { p_id: "30" },
      );
      const { res, status, json } = mockResponse();
      const next = mockNext();

      vi.mocked(isProjectOwner).mockResolvedValueOnce(mockOwner);
      vi.mocked(findUserById).mockResolvedValueOnce(mockFoundUserWithPushToken);
      vi.mocked(isUserAlreadyGotInvite).mockResolvedValueOnce([]);
      vi.mocked(getProjectName).mockResolvedValueOnce([
        { project_name: "Project Pegasus" },
      ]);
      vi.mocked(writeNewInvite).mockResolvedValueOnce();
      vi.mocked(pushExpoNotification).mockResolvedValueOnce(undefined);

      await sendInvitation(req, res, next);

      expect(getProjectName).toHaveBeenCalledWith(30);
      expect(writeNewInvite).toHaveBeenCalledWith(30, 1, "Backend Dev", 2);
      expect(pushExpoNotification).toHaveBeenCalledWith({
        to: "ExponentPushToken[abc123]",
        title: "Alice invited you to join",
        body: "Project Pegasus • Role: Backend Dev",
        data: { screen: "inbox" },
      });
      expect(status).toHaveBeenCalledWith(200);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Send invitation success",
        data: [],
      });
      expect(next).not.toHaveBeenCalled();
    });
  });

  // ── Error Handling ────────────────────────────────────────────────────────

  describe("Error handling", () => {
    it("calls next with error when isProjectOwner throws", async () => {
      const req = makeReq(
        { user_id: 1, position: "Developer", to_user_id: 2 },
        { p_id: "30" },
      );
      const { res, status } = mockResponse();
      const next = mockNext();
      const dbError = new Error("Owner check error");

      vi.mocked(isProjectOwner).mockRejectedValueOnce(dbError);

      await sendInvitation(req, res, next);

      expect(next).toHaveBeenCalledWith(dbError);
      expect(findUserById).not.toHaveBeenCalled();
      expect(status).not.toHaveBeenCalled();
    });

    it("calls next with error when findUserById throws", async () => {
      const req = makeReq(
        { user_id: 1, position: "Developer", to_user_id: 2 },
        { p_id: "30" },
      );
      const { res, status } = mockResponse();
      const next = mockNext();
      const dbError = new Error("Find user error");

      vi.mocked(isProjectOwner).mockResolvedValueOnce(mockOwner);
      vi.mocked(findUserById).mockRejectedValueOnce(dbError);

      await sendInvitation(req, res, next);

      expect(next).toHaveBeenCalledWith(dbError);
      expect(isUserAlreadyGotInvite).not.toHaveBeenCalled();
      expect(status).not.toHaveBeenCalled();
    });

    it("calls next with error when isUserAlreadyGotInvite throws", async () => {
      const req = makeReq(
        { user_id: 1, position: "Developer", to_user_id: 2 },
        { p_id: "30" },
      );
      const { res, status } = mockResponse();
      const next = mockNext();
      const dbError = new Error("Check invite error");

      vi.mocked(isProjectOwner).mockResolvedValueOnce(mockOwner);
      vi.mocked(findUserById).mockResolvedValueOnce(mockFoundUser);
      vi.mocked(isUserAlreadyGotInvite).mockRejectedValueOnce(dbError);

      await sendInvitation(req, res, next);

      expect(next).toHaveBeenCalledWith(dbError);
      expect(getProjectName).not.toHaveBeenCalled();
      expect(writeNewInvite).not.toHaveBeenCalled();
      expect(status).not.toHaveBeenCalled();
    });

    it("calls next with error when getProjectName throws", async () => {
      const req = makeReq(
        { user_id: 1, position: "Developer", to_user_id: 2 },
        { p_id: "30" },
      );
      const { res, status } = mockResponse();
      const next = mockNext();
      const dbError = new Error("Get project name error");

      vi.mocked(isProjectOwner).mockResolvedValueOnce(mockOwner);
      vi.mocked(findUserById).mockResolvedValueOnce(mockFoundUser);
      vi.mocked(isUserAlreadyGotInvite).mockResolvedValueOnce([]);
      vi.mocked(getProjectName).mockRejectedValueOnce(dbError);

      await sendInvitation(req, res, next);

      expect(next).toHaveBeenCalledWith(dbError);
      expect(writeNewInvite).not.toHaveBeenCalled();
      expect(pushExpoNotification).not.toHaveBeenCalled();
      expect(status).not.toHaveBeenCalled();
    });

    it("calls next with error when writeNewInvite throws", async () => {
      const req = makeReq(
        { user_id: 1, position: "Developer", to_user_id: 2 },
        { p_id: "30" },
      );
      const { res, status } = mockResponse();
      const next = mockNext();
      const dbError = new Error("Insert invite error");

      vi.mocked(isProjectOwner).mockResolvedValueOnce(mockOwner);
      vi.mocked(findUserById).mockResolvedValueOnce(mockFoundUser);
      vi.mocked(isUserAlreadyGotInvite).mockResolvedValueOnce([]);
      vi.mocked(getProjectName).mockResolvedValueOnce([
        { project_name: "Project Pegasus" },
      ]);
      vi.mocked(writeNewInvite).mockRejectedValueOnce(dbError);

      await sendInvitation(req, res, next);

      expect(next).toHaveBeenCalledWith(dbError);
      expect(pushExpoNotification).not.toHaveBeenCalled();
      expect(status).not.toHaveBeenCalled();
    });

    it("calls next with error when pushExpoNotification throws", async () => {
      const req = makeReq(
        { user_id: 1, position: "Developer", to_user_id: 2 },
        { p_id: "30" },
      );
      const { res, status } = mockResponse();
      const next = mockNext();
      const pushError = new Error("Push notification error");

      vi.mocked(isProjectOwner).mockResolvedValueOnce(mockOwner);
      vi.mocked(findUserById).mockResolvedValueOnce(mockFoundUserWithPushToken);
      vi.mocked(isUserAlreadyGotInvite).mockResolvedValueOnce([]);
      vi.mocked(getProjectName).mockResolvedValueOnce([
        { project_name: "Project Pegasus" },
      ]);
      vi.mocked(writeNewInvite).mockResolvedValueOnce();
      vi.mocked(pushExpoNotification).mockRejectedValueOnce(pushError);

      await sendInvitation(req, res, next);

      expect(next).toHaveBeenCalledWith(pushError);
      expect(status).not.toHaveBeenCalled();
    });
  });
});
