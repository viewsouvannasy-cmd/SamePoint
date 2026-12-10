import { describe, expect, it, vi, beforeEach } from "vitest";
import type { NextFunction, Request, Response } from "express";

// --- Mocks ---

vi.mock("../../../../src/controllers/project/members/member-query.js", () => ({
  updateMemberPosition: vi.fn(),
}));

vi.mock("../../../../src/utils/query/checkOwner.js", () => ({
  isProjectOwner: vi.fn(),
}));

// --- Imports (after mocks) ---

import { updateMemberPosition } from "../../../../src/controllers/project/members/member-query.js";
import { isProjectOwner } from "../../../../src/utils/query/checkOwner.js";
import { changeMemberPosition } from "../../../../src/controllers/project/members/member-controller.js";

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

describe("changeMemberPosition", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ── Validation ────────────────────────────────────────────────────────────

  describe("Validation", () => {
    it("returns 400 with point/content when user_id is missing", async () => {
      const req = makeReq(
        { new_position: "Tech Lead" },
        { p_id: "10", m_id: "5" },
      );
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await changeMemberPosition(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: { point: "user_id", content: "Invalid id" },
        data: [],
      });
      expect(isProjectOwner).not.toHaveBeenCalled();
      expect(updateMemberPosition).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });

    it("returns 400 with point/content when p_id param is invalid", async () => {
      const req = makeReq(
        { user_id: 1, new_position: "Tech Lead" },
        { p_id: "abc", m_id: "5" },
      );
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await changeMemberPosition(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: { point: "p_id", content: "Invalid id" },
        data: [],
      });
      expect(isProjectOwner).not.toHaveBeenCalled();
    });

    it("returns 400 with point/content when m_id param is invalid", async () => {
      const req = makeReq(
        { user_id: 1, new_position: "Tech Lead" },
        { p_id: "10", m_id: "0" },
      );
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await changeMemberPosition(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: { point: "m_id", content: "Invalid id" },
        data: [],
      });
      expect(isProjectOwner).not.toHaveBeenCalled();
    });

    it("returns 400 with point/content when new_position is missing", async () => {
      const req = makeReq({ user_id: 1 }, { p_id: "10", m_id: "5" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await changeMemberPosition(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: { point: "new_position", content: "New position is required" },
        data: [],
      });
      expect(isProjectOwner).not.toHaveBeenCalled();
    });

    it("returns 400 with point/content when new_position is blank after trimming", async () => {
      const req = makeReq(
        { user_id: 1, new_position: "   " },
        { p_id: "10", m_id: "5" },
      );
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await changeMemberPosition(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: { point: "new_position", content: "New position is required" },
        data: [],
      });
      expect(isProjectOwner).not.toHaveBeenCalled();
    });

    it("returns 400 with point/content when new_position exceeds 100 characters", async () => {
      const req = makeReq(
        { user_id: 1, new_position: "a".repeat(101) },
        { p_id: "10", m_id: "5" },
      );
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await changeMemberPosition(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: {
          point: "new_position",
          content: "New position must be 100 characters or less",
        },
        data: [],
      });
      expect(isProjectOwner).not.toHaveBeenCalled();
    });
  });

  // ── Authorization ─────────────────────────────────────────────────────────

  describe("Authorization", () => {
    it("returns 401 when user is not the project owner", async () => {
      const req = makeReq(
        { user_id: 2, new_position: "QA" },
        { p_id: "15", m_id: "8" },
      );
      const { res, status, json } = mockResponse();
      const next = mockNext();

      vi.mocked(isProjectOwner).mockResolvedValueOnce(false);

      await changeMemberPosition(req, res, next);

      expect(isProjectOwner).toHaveBeenCalledWith(2, 15);
      expect(status).toHaveBeenCalledWith(401);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "You are not be able to change member role",
        data: [],
      });
      expect(updateMemberPosition).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });
  });

  // ── Success Cases ─────────────────────────────────────────────────────────

  describe("Success", () => {
    it("updates member position with trimmed value and returns 202", async () => {
      const req = makeReq(
        { user_id: 1, new_position: "  Senior Engineer  " },
        { p_id: "20", m_id: "33" },
      );
      const { res, status, json } = mockResponse();
      const next = mockNext();

      vi.mocked(isProjectOwner).mockResolvedValueOnce(true);
      vi.mocked(updateMemberPosition).mockResolvedValueOnce();

      await changeMemberPosition(req, res, next);

      expect(isProjectOwner).toHaveBeenCalledWith(1, 20);
      expect(updateMemberPosition).toHaveBeenCalledWith(33, "Senior Engineer");
      expect(status).toHaveBeenCalledWith(202);
      expect(json).toHaveBeenCalledWith({
        ok: true,
        msg: "Update position success",
        data: [],
      });
      expect(next).not.toHaveBeenCalled();
    });
  });

  // ── Error Handling ────────────────────────────────────────────────────────

  describe("Error handling", () => {
    it("calls next with error when isProjectOwner throws", async () => {
      const req = makeReq(
        { user_id: 1, new_position: "QA" },
        { p_id: "20", m_id: "33" },
      );
      const { res, status } = mockResponse();
      const next = mockNext();
      const dbError = new Error("Owner check failed");

      vi.mocked(isProjectOwner).mockRejectedValueOnce(dbError);

      await changeMemberPosition(req, res, next);

      expect(next).toHaveBeenCalledWith(dbError);
      expect(updateMemberPosition).not.toHaveBeenCalled();
      expect(status).not.toHaveBeenCalled();
    });

    it("calls next with error when updateMemberPosition throws", async () => {
      const req = makeReq(
        { user_id: 1, new_position: "QA" },
        { p_id: "20", m_id: "33" },
      );
      const { res, status } = mockResponse();
      const next = mockNext();
      const dbError = new Error("Failed to update position");

      vi.mocked(isProjectOwner).mockResolvedValueOnce(true);
      vi.mocked(updateMemberPosition).mockRejectedValueOnce(dbError);

      await changeMemberPosition(req, res, next);

      expect(next).toHaveBeenCalledWith(dbError);
      expect(status).not.toHaveBeenCalled();
    });
  });
});
