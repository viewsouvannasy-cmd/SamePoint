import { describe, expect, it, vi, beforeEach } from "vitest";
import type { NextFunction, Request, Response } from "express";

// --- Mocks ---

vi.mock("../../../../src/controllers/project/members/member-query.js", () => ({
  readMemberDetail: vi.fn(),
}));

vi.mock("../../../../src/utils/query/checkValid.js", () => ({
  isUserMember: vi.fn(),
}));

// --- Imports (after mocks) ---

import { readMemberDetail } from "../../../../src/controllers/project/members/member-query.js";
import { isUserMember } from "../../../../src/utils/query/checkValid.js";
import { getMemberDetail } from "../../../../src/controllers/project/members/member-controller.js";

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

describe("getMemberDetail", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ── Validation ────────────────────────────────────────────────────────────

  describe("Validation", () => {
    it("returns 400 when user_id is missing", async () => {
      const req = makeReq({}, { p_id: "10", m_id: "5" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await getMemberDetail(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(isUserMember).not.toHaveBeenCalled();
      expect(readMemberDetail).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });

    it("returns 400 when user_id is not a positive integer", async () => {
      const req = makeReq({ user_id: -2 }, { p_id: "10", m_id: "5" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await getMemberDetail(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(isUserMember).not.toHaveBeenCalled();
    });

    it("returns 400 when p_id param is invalid", async () => {
      const req = makeReq({ user_id: 1 }, { p_id: "abc", m_id: "5" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await getMemberDetail(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(isUserMember).not.toHaveBeenCalled();
    });

    it("returns 400 when m_id param is invalid", async () => {
      const req = makeReq({ user_id: 1 }, { p_id: "10", m_id: "0" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await getMemberDetail(req, res, next);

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
      const req = makeReq({ user_id: 2 }, { p_id: "15", m_id: "8" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      vi.mocked(isUserMember).mockResolvedValueOnce(undefined);

      await getMemberDetail(req, res, next);

      expect(isUserMember).toHaveBeenCalledWith(15, 2);
      expect(status).toHaveBeenCalledWith(401);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid member",
        data: [],
      });
      expect(readMemberDetail).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });
  });

  // ── Success Cases ─────────────────────────────────────────────────────────

  describe("Success", () => {
    it("returns 200 with member detail when user is a project member", async () => {
      const req = makeReq({ user_id: 1 }, { p_id: "20", m_id: "33" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      const mockDetail = [
        {
          m_id: 33,
          user_name: "Bob",
          avatar_seed: "seed-bob",
          position: "Designer",
          create_at: new Date("2026-01-15T00:00:00Z"),
        },
      ];

      vi.mocked(isUserMember).mockResolvedValueOnce({ m_id: 10 });
      vi.mocked(readMemberDetail).mockResolvedValueOnce(mockDetail as never);

      await getMemberDetail(req, res, next);

      expect(isUserMember).toHaveBeenCalledWith(20, 1);
      expect(readMemberDetail).toHaveBeenCalledWith(33);
      expect(status).toHaveBeenCalledWith(200);
      expect(json).toHaveBeenCalledWith({
        ok: true,
        msg: "Get member detail success",
        data: mockDetail,
      });
      expect(next).not.toHaveBeenCalled();
    });
  });

  // ── Error Handling ────────────────────────────────────────────────────────

  describe("Error handling", () => {
    it("calls next with error when isUserMember throws", async () => {
      const req = makeReq({ user_id: 1 }, { p_id: "20", m_id: "33" });
      const { res, status } = mockResponse();
      const next = mockNext();
      const dbError = new Error("Membership check failed");

      vi.mocked(isUserMember).mockRejectedValueOnce(dbError);

      await getMemberDetail(req, res, next);

      expect(next).toHaveBeenCalledWith(dbError);
      expect(readMemberDetail).not.toHaveBeenCalled();
      expect(status).not.toHaveBeenCalled();
    });

    it("calls next with error when readMemberDetail throws", async () => {
      const req = makeReq({ user_id: 1 }, { p_id: "20", m_id: "33" });
      const { res, status } = mockResponse();
      const next = mockNext();
      const dbError = new Error("Failed to read member detail");

      vi.mocked(isUserMember).mockResolvedValueOnce({ m_id: 10 });
      vi.mocked(readMemberDetail).mockRejectedValueOnce(dbError);

      await getMemberDetail(req, res, next);

      expect(next).toHaveBeenCalledWith(dbError);
      expect(status).not.toHaveBeenCalled();
    });
  });
});
