import { describe, expect, it, vi, beforeEach } from "vitest";
import type { NextFunction, Request, Response } from "express";

// --- Mocks ---

vi.mock("../../../../src/controllers/project/members/member-query.js", () => ({
  removeMember: vi.fn(),
  removeAllMemberTasks: vi.fn(),
  removeInvite: vi.fn(),
}));

vi.mock("../../../../src/utils/query/checkOwner.js", () => ({
  isProjectOwner: vi.fn(),
}));

// --- Imports (after mocks) ---

import {
  removeMember,
  removeAllMemberTasks,
  removeInvite,
} from "../../../../src/controllers/project/members/member-query.js";
import { isProjectOwner } from "../../../../src/utils/query/checkOwner.js";
import { deleteMember } from "../../../../src/controllers/project/members/member-controller.js";

// --- Helpers ---

const mockResponse = () => {
  const json = vi.fn();
  const status = vi.fn(() => ({ json }));
  return { res: { status } as unknown as Response, status, json };
};

const mockNext = () => vi.fn() as unknown as NextFunction;

const makeReq = (
  body: unknown,
  params: Record<string, string> = { p_id: "1", m_id: "1" },
): Request => ({ body, params } as unknown as Request);

// --- Tests ---

describe("deleteMember", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ── Validation ────────────────────────────────────────────────────────────

  describe("Validation", () => {
    it("returns 400 when user_id is missing", async () => {
      const req = makeReq({}, { p_id: "10", m_id: "5" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await deleteMember(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(isProjectOwner).not.toHaveBeenCalled();
      expect(removeMember).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });

    it("returns 400 when user_id is not a positive integer", async () => {
      const req = makeReq({ user_id: -1 }, { p_id: "10", m_id: "5" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await deleteMember(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(isProjectOwner).not.toHaveBeenCalled();
    });

    it("returns 400 when p_id param is invalid", async () => {
      const req = makeReq({ user_id: 1 }, { p_id: "abc", m_id: "5" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await deleteMember(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(isProjectOwner).not.toHaveBeenCalled();
    });

    it("returns 400 when m_id param is invalid", async () => {
      const req = makeReq({ user_id: 1 }, { p_id: "10", m_id: "0" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await deleteMember(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(isProjectOwner).not.toHaveBeenCalled();
    });
  });

  // ── Authorization ─────────────────────────────────────────────────────────

  describe("Authorization", () => {
    it("returns 401 when user is not the project owner", async () => {
      const req = makeReq({ user_id: 2 }, { p_id: "15", m_id: "8" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      vi.mocked(isProjectOwner).mockResolvedValueOnce(false);

      await deleteMember(req, res, next);

      expect(isProjectOwner).toHaveBeenCalledWith(2, 15);
      expect(status).toHaveBeenCalledWith(401);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "You are not be able to delete user",
        data: [],
      });
      expect(removeMember).not.toHaveBeenCalled();
      expect(removeAllMemberTasks).not.toHaveBeenCalled();
      expect(removeInvite).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });
  });

  // ── Success Cases ─────────────────────────────────────────────────────────

  describe("Success", () => {
    it("removes member, member tasks, and invite and returns 200", async () => {
      const req = makeReq({ user_id: 1 }, { p_id: "20", m_id: "33" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      vi.mocked(isProjectOwner).mockResolvedValueOnce(true);
      vi.mocked(removeMember).mockResolvedValueOnce([{ member_user_id: 77 }]);
      vi.mocked(removeAllMemberTasks).mockResolvedValueOnce();
      vi.mocked(removeInvite).mockResolvedValueOnce();

      await deleteMember(req, res, next);

      expect(isProjectOwner).toHaveBeenCalledWith(1, 20);
      expect(removeMember).toHaveBeenCalledWith(33);
      expect(removeAllMemberTasks).toHaveBeenCalledWith(33);
      expect(removeInvite).toHaveBeenCalledWith(20, 77);
      expect(status).toHaveBeenCalledWith(200);
      expect(json).toHaveBeenCalledWith({
        ok: true,
        msg: "Remove member success",
        data: [],
      });
      expect(next).not.toHaveBeenCalled();
    });

    it("responds 200 when removeMember returns Infinity fallback (no matching member row)", async () => {
      const req = makeReq({ user_id: 1 }, { p_id: "20", m_id: "999" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      vi.mocked(isProjectOwner).mockResolvedValueOnce(true);
      vi.mocked(removeMember).mockResolvedValueOnce([
        { member_user_id: Infinity },
      ]);
      vi.mocked(removeAllMemberTasks).mockResolvedValueOnce();
      vi.mocked(removeInvite).mockResolvedValueOnce();

      await deleteMember(req, res, next);

      expect(removeMember).toHaveBeenCalledWith(999);
      expect(removeAllMemberTasks).toHaveBeenCalledWith(999);
      expect(status).toHaveBeenCalledWith(200);
      expect(json).toHaveBeenCalledWith({
        ok: true,
        msg: "Remove member success",
        data: [],
      });
      expect(next).not.toHaveBeenCalled();
    });
  });

  // ── Error Handling ────────────────────────────────────────────────────────

  describe("Error handling", () => {
    it("calls next with error when isProjectOwner throws", async () => {
      const req = makeReq({ user_id: 1 }, { p_id: "20", m_id: "33" });
      const { res, status } = mockResponse();
      const next = mockNext();
      const dbError = new Error("Owner check failed");

      vi.mocked(isProjectOwner).mockRejectedValueOnce(dbError);

      await deleteMember(req, res, next);

      expect(next).toHaveBeenCalledWith(dbError);
      expect(removeMember).not.toHaveBeenCalled();
      expect(status).not.toHaveBeenCalled();
    });

    it("calls next with error when removeMember or removeAllMemberTasks throws", async () => {
      const req = makeReq({ user_id: 1 }, { p_id: "20", m_id: "33" });
      const { res, status } = mockResponse();
      const next = mockNext();
      const dbError = new Error("Failed to remove member tasks");

      vi.mocked(isProjectOwner).mockResolvedValueOnce(true);
      vi.mocked(removeMember).mockResolvedValueOnce([{ member_user_id: 77 }]);
      vi.mocked(removeAllMemberTasks).mockRejectedValueOnce(dbError);

      await deleteMember(req, res, next);

      expect(next).toHaveBeenCalledWith(dbError);
      expect(removeInvite).not.toHaveBeenCalled();
      expect(status).not.toHaveBeenCalled();
    });

    it("calls next with error when removeInvite throws", async () => {
      const req = makeReq({ user_id: 1 }, { p_id: "20", m_id: "33" });
      const { res, status } = mockResponse();
      const next = mockNext();
      const dbError = new Error("Failed to remove invite");

      vi.mocked(isProjectOwner).mockResolvedValueOnce(true);
      vi.mocked(removeMember).mockResolvedValueOnce([{ member_user_id: 77 }]);
      vi.mocked(removeAllMemberTasks).mockResolvedValueOnce();
      vi.mocked(removeInvite).mockRejectedValueOnce(dbError);

      await deleteMember(req, res, next);

      expect(next).toHaveBeenCalledWith(dbError);
      expect(status).not.toHaveBeenCalled();
    });
  });
});
