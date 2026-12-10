import { describe, expect, it, vi, beforeEach } from "vitest";
import type { NextFunction, Request, Response } from "express";

// --- Mocks ---

vi.mock("../../../../src/controllers/project/members/member-query.js", () => ({
  readSearchMembers: vi.fn(),
}));

vi.mock("../../../../src/utils/query/checkValid.js", () => ({
  isUserMember: vi.fn(),
}));

// --- Imports (after mocks) ---

import { readSearchMembers } from "../../../../src/controllers/project/members/member-query.js";
import { isUserMember } from "../../../../src/utils/query/checkValid.js";
import { searchMembers } from "../../../../src/controllers/project/members/member-controller.js";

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

describe("searchMembers", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ── Validation ────────────────────────────────────────────────────────────

  describe("Validation", () => {
    it("returns 400 when user_id is missing", async () => {
      const req = makeReq({ search: "alice" }, { p_id: "10" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await searchMembers(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(isUserMember).not.toHaveBeenCalled();
      expect(readSearchMembers).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });

    it("returns 400 when p_id param is invalid", async () => {
      const req = makeReq({ user_id: 1, search: "alice" }, { p_id: "bad" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await searchMembers(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(isUserMember).not.toHaveBeenCalled();
    });

    it("returns 400 when search is missing", async () => {
      const req = makeReq({ user_id: 1 }, { p_id: "10" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await searchMembers(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Please provide the content to search",
        data: [],
      });
      expect(isUserMember).not.toHaveBeenCalled();
    });

    it("returns 400 when search is not a string", async () => {
      const req = makeReq({ user_id: 1, search: 42 }, { p_id: "10" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await searchMembers(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Please provide the content to search",
        data: [],
      });
      expect(isUserMember).not.toHaveBeenCalled();
    });
  });

  // ── Empty Search Query ────────────────────────────────────────────────────

  describe("Empty search query", () => {
    it("returns 200 with empty data and skips membership check and DB query when search is empty", async () => {
      const req = makeReq({ user_id: 1, search: "" }, { p_id: "10" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await searchMembers(req, res, next);

      expect(status).toHaveBeenCalledWith(200);
      expect(json).toHaveBeenCalledWith({
        ok: true,
        msg: "Search members success",
        data: [],
      });
      expect(isUserMember).not.toHaveBeenCalled();
      expect(readSearchMembers).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });

    it("returns 200 with empty data when search is only whitespace", async () => {
      const req = makeReq({ user_id: 1, search: "   " }, { p_id: "10" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await searchMembers(req, res, next);

      expect(status).toHaveBeenCalledWith(200);
      expect(json).toHaveBeenCalledWith({
        ok: true,
        msg: "Search members success",
        data: [],
      });
      expect(isUserMember).not.toHaveBeenCalled();
      expect(readSearchMembers).not.toHaveBeenCalled();
    });
  });

  // ── Authorization ─────────────────────────────────────────────────────────

  describe("Authorization", () => {
    it("returns 401 when user is not a member of the project", async () => {
      const req = makeReq({ user_id: 2, search: "bob" }, { p_id: "15" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      vi.mocked(isUserMember).mockResolvedValueOnce(undefined);

      await searchMembers(req, res, next);

      expect(isUserMember).toHaveBeenCalledWith(15, 2);
      expect(status).toHaveBeenCalledWith(401);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid member",
        data: [],
      });
      expect(readSearchMembers).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });
  });

  // ── Success Cases ─────────────────────────────────────────────────────────

  describe("Success", () => {
    it("trims, lowercases search term and returns matching members", async () => {
      const req = makeReq(
        { user_id: 1, search: "  Backend DEV  " },
        { p_id: "20" },
      );
      const { res, status, json } = mockResponse();
      const next = mockNext();

      const mockMembers = [
        {
          m_id: 12,
          user_name: "Charlie",
          avatar_seed: "seed-c",
          position: "Backend Dev",
        },
      ];

      vi.mocked(isUserMember).mockResolvedValueOnce({ m_id: 10 });
      vi.mocked(readSearchMembers).mockResolvedValueOnce(mockMembers as never);

      await searchMembers(req, res, next);

      expect(isUserMember).toHaveBeenCalledWith(20, 1);
      expect(readSearchMembers).toHaveBeenCalledWith(20, "backend dev");
      expect(status).toHaveBeenCalledWith(200);
      expect(json).toHaveBeenCalledWith({
        ok: true,
        msg: "Search members success",
        data: mockMembers,
      });
      expect(next).not.toHaveBeenCalled();
    });

    it("returns empty array when no members match", async () => {
      const req = makeReq({ user_id: 1, search: "nobody" }, { p_id: "20" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      vi.mocked(isUserMember).mockResolvedValueOnce({ m_id: 10 });
      vi.mocked(readSearchMembers).mockResolvedValueOnce([]);

      await searchMembers(req, res, next);

      expect(readSearchMembers).toHaveBeenCalledWith(20, "nobody");
      expect(status).toHaveBeenCalledWith(200);
      expect(json).toHaveBeenCalledWith({
        ok: true,
        msg: "Search members success",
        data: [],
      });
      expect(next).not.toHaveBeenCalled();
    });
  });

  // ── Error Handling ────────────────────────────────────────────────────────

  describe("Error handling", () => {
    it("calls next with error when isUserMember throws", async () => {
      const req = makeReq({ user_id: 1, search: "alice" }, { p_id: "20" });
      const { res, status } = mockResponse();
      const next = mockNext();
      const dbError = new Error("Membership check failed");

      vi.mocked(isUserMember).mockRejectedValueOnce(dbError);

      await searchMembers(req, res, next);

      expect(next).toHaveBeenCalledWith(dbError);
      expect(readSearchMembers).not.toHaveBeenCalled();
      expect(status).not.toHaveBeenCalled();
    });

    it("calls next with error when readSearchMembers throws", async () => {
      const req = makeReq({ user_id: 1, search: "alice" }, { p_id: "20" });
      const { res, status } = mockResponse();
      const next = mockNext();
      const dbError = new Error("Failed to search members");

      vi.mocked(isUserMember).mockResolvedValueOnce({ m_id: 10 });
      vi.mocked(readSearchMembers).mockRejectedValueOnce(dbError);

      await searchMembers(req, res, next);

      expect(next).toHaveBeenCalledWith(dbError);
      expect(status).not.toHaveBeenCalled();
    });
  });
});
