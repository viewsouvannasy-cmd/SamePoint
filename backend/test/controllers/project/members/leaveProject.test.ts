import { describe, expect, it, vi, beforeEach } from "vitest";
import type { NextFunction, Request, Response } from "express";

// --- Mocks ---

vi.mock("../../../../src/controllers/project/members/member-query.js", () => ({
  memberLeaveProject: vi.fn(),
  removeInvite: vi.fn(),
}));

vi.mock("../../../../src/utils/query/checkValid.js", () => ({
  isUserMember: vi.fn(),
}));

vi.mock("../../../../src/utils/query/insert.js", () => ({
  writeNewMessage: vi.fn(),
}));

// --- Imports (after mocks) ---

import {
  memberLeaveProject,
  removeInvite,
} from "../../../../src/controllers/project/members/member-query.js";
import { isUserMember } from "../../../../src/utils/query/checkValid.js";
import { writeNewMessage } from "../../../../src/utils/query/insert.js";
import { leaveProject } from "../../../../src/controllers/project/members/member-controller.js";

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

// --- Tests ---

describe("leaveProject", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ── Validation ────────────────────────────────────────────────────────────

  describe("Validation", () => {
    it("returns 400 when user_id is missing", async () => {
      const req = makeReq({}, { p_id: "10" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await leaveProject(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(isUserMember).not.toHaveBeenCalled();
      expect(memberLeaveProject).not.toHaveBeenCalled();
      expect(removeInvite).not.toHaveBeenCalled();
      expect(writeNewMessage).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });

    it("returns 400 when user_id is not a positive integer", async () => {
      const req = makeReq({ user_id: 0 }, { p_id: "10" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await leaveProject(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(isUserMember).not.toHaveBeenCalled();
    });

    it("returns 400 when p_id param is invalid", async () => {
      const req = makeReq({ user_id: 1 }, { p_id: "abc" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await leaveProject(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(isUserMember).not.toHaveBeenCalled();
    });
  });

  // ── Authorization ─────────────────────────────────────────────────────────

  describe("Authorization", () => {
    it("returns 401 when user is not a member of the project", async () => {
      const req = makeReq({ user_id: 3 }, { p_id: "15" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      vi.mocked(isUserMember).mockResolvedValueOnce(undefined);

      await leaveProject(req, res, next);

      expect(isUserMember).toHaveBeenCalledWith(15, 3);
      expect(status).toHaveBeenCalledWith(401);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid member",
        data: [],
      });
      expect(memberLeaveProject).not.toHaveBeenCalled();
      expect(removeInvite).not.toHaveBeenCalled();
      expect(writeNewMessage).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });
  });

  // ── Success Cases ─────────────────────────────────────────────────────────

  describe("Success", () => {
    it("removes member and invitation and returns 202", async () => {
      const req = makeReq({ user_id: 4 }, { p_id: "25" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      vi.mocked(isUserMember).mockResolvedValueOnce({ m_id: 88 });
      vi.mocked(memberLeaveProject).mockResolvedValueOnce([
        { member_user_id: 4 },
      ]);
      vi.mocked(removeInvite).mockResolvedValueOnce();
      vi.mocked(writeNewMessage).mockResolvedValueOnce([] as never);

      await leaveProject(req, res, next);

      expect(isUserMember).toHaveBeenCalledWith(25, 4);
      expect(memberLeaveProject).toHaveBeenCalledWith(88);
      expect(removeInvite).toHaveBeenCalledWith(25, 4);
      expect(writeNewMessage).toHaveBeenCalledWith(
        25,
        88,
        "exited the project",
        "system",
      );
      expect(status).toHaveBeenCalledWith(202);
      expect(json).toHaveBeenCalledWith({
        ok: true,
        msg: "Leave project success",
        data: [],
      });
      expect(next).not.toHaveBeenCalled();
    });
  });

  // ── Error Handling ────────────────────────────────────────────────────────

  describe("Error handling", () => {
    it("calls next with error when isUserMember throws", async () => {
      const req = makeReq({ user_id: 4 }, { p_id: "25" });
      const { res, status } = mockResponse();
      const next = mockNext();
      const dbError = new Error("Membership check failed");

      vi.mocked(isUserMember).mockRejectedValueOnce(dbError);

      await leaveProject(req, res, next);

      expect(next).toHaveBeenCalledWith(dbError);
      expect(memberLeaveProject).not.toHaveBeenCalled();
      expect(removeInvite).not.toHaveBeenCalled();
      expect(writeNewMessage).not.toHaveBeenCalled();
      expect(status).not.toHaveBeenCalled();
    });

    it("calls next with error when memberLeaveProject throws", async () => {
      const req = makeReq({ user_id: 4 }, { p_id: "25" });
      const { res, status } = mockResponse();
      const next = mockNext();
      const dbError = new Error("Failed to remove member");

      vi.mocked(isUserMember).mockResolvedValueOnce({ m_id: 88 });
      vi.mocked(memberLeaveProject).mockRejectedValueOnce(dbError);
      vi.mocked(removeInvite).mockResolvedValueOnce();
      vi.mocked(writeNewMessage).mockResolvedValueOnce([] as never);

      await leaveProject(req, res, next);

      expect(next).toHaveBeenCalledWith(dbError);
      expect(status).not.toHaveBeenCalled();
    });

    it("calls next with error when removeInvite throws", async () => {
      const req = makeReq({ user_id: 4 }, { p_id: "25" });
      const { res, status } = mockResponse();
      const next = mockNext();
      const dbError = new Error("Failed to remove invite");

      vi.mocked(isUserMember).mockResolvedValueOnce({ m_id: 88 });
      vi.mocked(memberLeaveProject).mockResolvedValueOnce([
        { member_user_id: 4 },
      ]);
      vi.mocked(removeInvite).mockRejectedValueOnce(dbError);
      vi.mocked(writeNewMessage).mockResolvedValueOnce([] as never);

      await leaveProject(req, res, next);

      expect(next).toHaveBeenCalledWith(dbError);
      expect(status).not.toHaveBeenCalled();
    });
  });
});
