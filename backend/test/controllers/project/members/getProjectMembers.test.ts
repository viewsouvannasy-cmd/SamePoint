import { describe, expect, it, vi, beforeEach } from "vitest";
import type { NextFunction, Request, Response } from "express";

// --- Mocks ---

vi.mock("../../../../src/controllers/project/members/member-query.js", () => ({
  readProjectMembers: vi.fn(),
}));

vi.mock("../../../../src/utils/query/checkValid.js", () => ({
  isUserMember: vi.fn(),
}));

// --- Imports (after mocks) ---

import { readProjectMembers } from "../../../../src/controllers/project/members/member-query.js";
import { isUserMember } from "../../../../src/utils/query/checkValid.js";
import { getProjectMembers } from "../../../../src/controllers/project/members/member-controller.js";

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

describe("getProjectMembers", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ── Validation ────────────────────────────────────────────────────────────

  describe("Validation", () => {
    it("returns 400 when user_id is missing", async () => {
      const req = makeReq({}, { p_id: "10" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await getProjectMembers(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(isUserMember).not.toHaveBeenCalled();
      expect(readProjectMembers).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });

    it("returns 400 when user_id is not a positive integer", async () => {
      const req = makeReq({ user_id: -1 }, { p_id: "10" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await getProjectMembers(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(isUserMember).not.toHaveBeenCalled();
    });

    it("returns 400 when p_id param is non-numeric", async () => {
      const req = makeReq({ user_id: 1 }, { p_id: "abc" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await getProjectMembers(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(isUserMember).not.toHaveBeenCalled();
    });

    it("returns 400 when p_id param is zero", async () => {
      const req = makeReq({ user_id: 1 }, { p_id: "0" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await getProjectMembers(req, res, next);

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
      const req = makeReq({ user_id: 2 }, { p_id: "15" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      vi.mocked(isUserMember).mockResolvedValueOnce(undefined);

      await getProjectMembers(req, res, next);

      expect(isUserMember).toHaveBeenCalledWith(15, 2);
      expect(status).toHaveBeenCalledWith(401);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid member",
        data: [],
      });
      expect(readProjectMembers).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });
  });

  // ── Success Cases ─────────────────────────────────────────────────────────

  describe("Success", () => {
    it("returns 200 with project members when user is a member", async () => {
      const req = makeReq({ user_id: 1 }, { p_id: "20" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      const mockMembers = [
        { m_id: 10, user_name: "Alice", avatar_seed: "seed-1", position: "admin" },
        { m_id: 11, user_name: "Bob", avatar_seed: "seed-2", position: "dev" },
      ];

      vi.mocked(isUserMember).mockResolvedValueOnce({ m_id: 10 });
      vi.mocked(readProjectMembers).mockResolvedValueOnce(mockMembers as never);

      await getProjectMembers(req, res, next);

      expect(isUserMember).toHaveBeenCalledWith(20, 1);
      expect(readProjectMembers).toHaveBeenCalledWith(20);
      expect(status).toHaveBeenCalledWith(200);
      expect(json).toHaveBeenCalledWith({
        ok: true,
        msg: "Get project members success",
        data: mockMembers,
      });
      expect(next).not.toHaveBeenCalled();
    });
  });

  // ── Error Handling ────────────────────────────────────────────────────────

  describe("Error handling", () => {
    it("calls next with error when isUserMember throws", async () => {
      const req = makeReq({ user_id: 1 }, { p_id: "20" });
      const { res, status } = mockResponse();
      const next = mockNext();
      const dbError = new Error("Membership check failed");

      vi.mocked(isUserMember).mockRejectedValueOnce(dbError);

      await getProjectMembers(req, res, next);

      expect(next).toHaveBeenCalledWith(dbError);
      expect(readProjectMembers).not.toHaveBeenCalled();
      expect(status).not.toHaveBeenCalled();
    });

    it("calls next with error when readProjectMembers throws", async () => {
      const req = makeReq({ user_id: 1 }, { p_id: "20" });
      const { res, status } = mockResponse();
      const next = mockNext();
      const dbError = new Error("Failed to read project members");

      vi.mocked(isUserMember).mockResolvedValueOnce({ m_id: 10 });
      vi.mocked(readProjectMembers).mockRejectedValueOnce(dbError);

      await getProjectMembers(req, res, next);

      expect(next).toHaveBeenCalledWith(dbError);
      expect(status).not.toHaveBeenCalled();
    });
  });
});
