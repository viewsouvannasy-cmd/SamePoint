import { describe, expect, it, vi, beforeEach } from "vitest";
import type { NextFunction, Request, Response } from "express";

// --- Mocks ---

vi.mock("../../../src/controllers/user/user-query.js", () => ({
  isUserGotInvite: vi.fn(),
  checkUserHaveBeenMember: vi.fn(),
  updateInviteStatus: vi.fn(),
}));

vi.mock("../../../src/controllers/project/members/member-query.js", () => ({
  memberReturnToProject: vi.fn(),
}));

vi.mock("../../../src/utils/query/insert.js", () => ({
  writeNewMember: vi.fn(),
  writeNewMessage: vi.fn(),
}));

vi.mock("../../../src/configs/cloudinary.js", () => ({
  uploadFileToCloudinary: vi.fn(),
  destoryProfile: vi.fn(),
}));

// --- Imports (after mocks) ---

import {
  isUserGotInvite,
  checkUserHaveBeenMember,
  updateInviteStatus,
} from "../../../src/controllers/user/user-query.js";
import { memberReturnToProject } from "../../../src/controllers/project/members/member-query.js";
import {
  writeNewMember,
  writeNewMessage,
} from "../../../src/utils/query/insert.js";
import { acceptInvite } from "../../../src/controllers/user/user-controller.js";

// --- Helpers ---

const mockResponse = () => {
  const json = vi.fn();
  const status = vi.fn(() => ({ json }));
  return { res: { status } as unknown as Response, status, json };
};

const mockNext = () => vi.fn() as unknown as NextFunction;

const makeReq = (
  body: unknown,
  params: Record<string, string> = {},
): Request => ({ body, params }) as unknown as Request;

// --- Tests ---

describe("acceptInvite", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ── Validation ────────────────────────────────────────────────────────────

  describe("validation", () => {
    it("returns 400 when user_id is missing", async () => {
      const req = makeReq({ position: "Backend Dev" }, { inbox_id: "5" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await acceptInvite(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: expect.any(String),
        data: [],
      });
      expect(isUserGotInvite).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });

    it("returns 400 when user_id is not a positive integer", async () => {
      const req = makeReq(
        { user_id: 0, position: "Backend Dev" },
        { inbox_id: "5" },
      );
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await acceptInvite(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(isUserGotInvite).not.toHaveBeenCalled();
    });

    it("returns 400 when inbox_id param is missing", async () => {
      const req = makeReq({ user_id: 1, position: "Backend Dev" }, {});
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await acceptInvite(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(isUserGotInvite).not.toHaveBeenCalled();
    });

    it("returns 400 when inbox_id param is not a positive integer", async () => {
      const req = makeReq(
        { user_id: 1, position: "Backend Dev" },
        { inbox_id: "abc" },
      );
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await acceptInvite(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(isUserGotInvite).not.toHaveBeenCalled();
    });

    it("returns 400 when inbox_id param is zero or negative", async () => {
      const req = makeReq(
        { user_id: 1, position: "Backend Dev" },
        { inbox_id: "-3" },
      );
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await acceptInvite(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(isUserGotInvite).not.toHaveBeenCalled();
    });

    it("returns 400 when position is missing", async () => {
      const req = makeReq({ user_id: 1 }, { inbox_id: "5" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await acceptInvite(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Position is required",
        data: [],
      });
      expect(isUserGotInvite).not.toHaveBeenCalled();
    });

    it("returns 400 when trimmed position is empty", async () => {
      const req = makeReq({ user_id: 1, position: "   " }, { inbox_id: "5" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await acceptInvite(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Position is required",
        data: [],
      });
      expect(isUserGotInvite).not.toHaveBeenCalled();
    });

    it("returns 400 when position exceeds 100 characters", async () => {
      const req = makeReq(
        { user_id: 1, position: "a".repeat(101) },
        { inbox_id: "5" },
      );
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await acceptInvite(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Position must be 100 characters or less",
        data: [],
      });
      expect(isUserGotInvite).not.toHaveBeenCalled();
    });
  });

  // ── Accept invitation flow ────────────────────────────────────────────────

  describe("accept invitation flow", () => {
    it("returns 401 when invitation is not found for user", async () => {
      vi.mocked(isUserGotInvite).mockResolvedValueOnce([]);

      const req = makeReq(
        { user_id: 7, position: "Backend Dev" },
        { inbox_id: "5" },
      );
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await acceptInvite(req, res, next);

      expect(isUserGotInvite).toHaveBeenCalledWith(5, 7);
      expect(updateInviteStatus).not.toHaveBeenCalled();
      expect(writeNewMember).not.toHaveBeenCalled();
      expect(status).toHaveBeenCalledWith(401);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid invitation",
        data: [],
      });
      expect(next).not.toHaveBeenCalled();
    });

    it("accepts invitation, trims position, adds member, logs system message, and returns 201", async () => {
      vi.mocked(isUserGotInvite).mockResolvedValueOnce([{ p_id: 42 }]);
      vi.mocked(checkUserHaveBeenMember).mockResolvedValueOnce(null);
      vi.mocked(updateInviteStatus).mockResolvedValueOnce(undefined);
      vi.mocked(writeNewMember).mockResolvedValueOnce([{ m_id: 15 }]);
      vi.mocked(writeNewMessage).mockResolvedValueOnce([] as never);

      const req = makeReq(
        { user_id: 7, position: "  Backend Dev  " },
        { inbox_id: "5" },
      );
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await acceptInvite(req, res, next);

      expect(isUserGotInvite).toHaveBeenCalledWith(5, 7);
      expect(checkUserHaveBeenMember).toHaveBeenCalledWith(42, 7);
      expect(updateInviteStatus).toHaveBeenCalledWith(5, "accepted");
      expect(writeNewMember).toHaveBeenCalledWith(42, 7, "Backend Dev", false);
      expect(writeNewMessage).toHaveBeenCalledWith(
        42,
        15,
        "joined project as Backend Dev",
        "system",
      );
      expect(memberReturnToProject).not.toHaveBeenCalled();
      expect(status).toHaveBeenCalledWith(201);
      expect(json).toHaveBeenCalledWith({
        ok: true,
        msg: "accept invited success",
        data: [],
      });
      expect(next).not.toHaveBeenCalled();
    });

    it("returns previous member to project and logs system message when user was already a member", async () => {
      vi.mocked(isUserGotInvite).mockResolvedValueOnce([{ p_id: 42 }]);
      vi.mocked(checkUserHaveBeenMember).mockResolvedValueOnce({ m_id: 99 });
      vi.mocked(memberReturnToProject).mockResolvedValueOnce(undefined);
      vi.mocked(writeNewMessage).mockResolvedValueOnce([] as never);

      const req = makeReq(
        { user_id: 7, position: "Backend Dev" },
        { inbox_id: "5" },
      );
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await acceptInvite(req, res, next);

      expect(memberReturnToProject).toHaveBeenCalledWith(99);
      expect(writeNewMessage).toHaveBeenCalledWith(
        42,
        99,
        "returned to the project as Backend Dev",
        "system",
      );
      expect(updateInviteStatus).not.toHaveBeenCalled();
      expect(writeNewMember).not.toHaveBeenCalled();
      expect(status).toHaveBeenCalledWith(201);
      expect(json).toHaveBeenCalledWith({
        ok: true,
        msg: "accept invited success",
        data: [],
      });
      expect(next).not.toHaveBeenCalled();
    });

    it("accepts boundary position length of 100 characters", async () => {
      const maxPosition = "P".repeat(100);
      vi.mocked(isUserGotInvite).mockResolvedValueOnce([{ p_id: 42 }]);
      vi.mocked(checkUserHaveBeenMember).mockResolvedValueOnce(null);
      vi.mocked(updateInviteStatus).mockResolvedValueOnce(undefined);
      vi.mocked(writeNewMember).mockResolvedValueOnce([{ m_id: 16 }]);
      vi.mocked(writeNewMessage).mockResolvedValueOnce([] as never);

      const req = makeReq(
        { user_id: 7, position: maxPosition },
        { inbox_id: "5" },
      );
      const { res, status } = mockResponse();
      const next = mockNext();

      await acceptInvite(req, res, next);

      expect(writeNewMember).toHaveBeenCalledWith(42, 7, maxPosition, false);
      expect(writeNewMessage).toHaveBeenCalledWith(
        42,
        16,
        `joined project as ${maxPosition}`,
        "system",
      );
      expect(status).toHaveBeenCalledWith(201);
      expect(next).not.toHaveBeenCalled();
    });
  });

  // ── Error handling ────────────────────────────────────────────────────────

  describe("error handling", () => {
    it("forwards unexpected errors from isUserGotInvite to next()", async () => {
      const dbError = new Error("Lookup failed");
      vi.mocked(isUserGotInvite).mockRejectedValueOnce(dbError);

      const req = makeReq(
        { user_id: 7, position: "Backend Dev" },
        { inbox_id: "5" },
      );
      const { res, status } = mockResponse();
      const next = mockNext();

      await acceptInvite(req, res, next);

      expect(next).toHaveBeenCalledWith(dbError);
      expect(status).not.toHaveBeenCalled();
    });

    it("forwards unexpected errors from updateInviteStatus or writeNewMember to next()", async () => {
      const dbError = new Error("Write failed");
      vi.mocked(isUserGotInvite).mockResolvedValueOnce([{ p_id: 42 }]);
      vi.mocked(checkUserHaveBeenMember).mockResolvedValueOnce(null);
      vi.mocked(updateInviteStatus).mockRejectedValueOnce(dbError);
      vi.mocked(writeNewMember).mockResolvedValueOnce([{ m_id: 17 }]);

      const req = makeReq(
        { user_id: 7, position: "Backend Dev" },
        { inbox_id: "5" },
      );
      const { res, status } = mockResponse();
      const next = mockNext();

      await acceptInvite(req, res, next);

      expect(next).toHaveBeenCalledWith(dbError);
      expect(status).not.toHaveBeenCalled();
    });
  });
});
