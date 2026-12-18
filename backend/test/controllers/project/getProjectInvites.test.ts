import { describe, expect, it, vi, beforeEach } from "vitest";
import type { NextFunction, Request, Response } from "express";

// --- Mocks ---

vi.mock("../../../src/controllers/project/project-query.js", () => ({
  readProjectInvitation: vi.fn(),
}));

vi.mock("../../../src/utils/query/checkValid.js", () => ({
  isUserMember: vi.fn(),
}));

// --- Imports (after mocks) ---

import { readProjectInvitation } from "../../../src/controllers/project/project-query.js";
import { isUserMember } from "../../../src/utils/query/checkValid.js";
import { getProjectInvites } from "../../../src/controllers/project/project-controller.js";
import type { ProjectInvitation } from "../../../src/types/query.js";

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
): Request => ({ body, params }) as unknown as Request;

// --- Tests ---

describe("getProjectInvites", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ── Validation ────────────────────────────────────────────────────────────

  describe("Validation", () => {
    it("returns 400 when user_id is missing", async () => {
      const req = makeReq({}, { p_id: "10" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await getProjectInvites(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(isUserMember).not.toHaveBeenCalled();
      expect(readProjectInvitation).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });

    it("returns 400 when user_id is not a positive integer", async () => {
      const req = makeReq({ user_id: -1 }, { p_id: "10" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await getProjectInvites(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(isUserMember).not.toHaveBeenCalled();
      expect(readProjectInvitation).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });

    it("returns 400 when p_id param is non-numeric", async () => {
      const req = makeReq({ user_id: 1 }, { p_id: "invalid" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await getProjectInvites(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(isUserMember).not.toHaveBeenCalled();
      expect(readProjectInvitation).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });

    it("returns 400 when p_id param is zero", async () => {
      const req = makeReq({ user_id: 1 }, { p_id: "0" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await getProjectInvites(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(isUserMember).not.toHaveBeenCalled();
      expect(readProjectInvitation).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });
  });

  // ── Authorization ─────────────────────────────────────────────────────────

  describe("Authorization", () => {
    it("returns 401 when user is not a member of the project", async () => {
      const req = makeReq({ user_id: 5 }, { p_id: "12" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      vi.mocked(isUserMember).mockResolvedValueOnce(undefined);

      await getProjectInvites(req, res, next);

      expect(isUserMember).toHaveBeenCalledWith(12, 5);
      expect(status).toHaveBeenCalledWith(401);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invliad members",
        data: [],
      });
      expect(readProjectInvitation).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });
  });

  // ── Success Cases ─────────────────────────────────────────────────────────

  describe("Success", () => {
    it("returns 200 with empty array when project has no invitations", async () => {
      const req = makeReq({ user_id: 3 }, { p_id: "25" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      vi.mocked(isUserMember).mockResolvedValueOnce({ m_id: 10 });
      vi.mocked(readProjectInvitation).mockResolvedValueOnce([]);

      await getProjectInvites(req, res, next);

      expect(isUserMember).toHaveBeenCalledWith(25, 3);
      expect(readProjectInvitation).toHaveBeenCalledWith(25);
      expect(status).toHaveBeenCalledWith(200);
      expect(json).toHaveBeenCalledWith({
        ok: true,
        msg: "Get project invites success",
        data: [],
      });
      expect(next).not.toHaveBeenCalled();
    });

    it("returns 200 with invitation list when invitations exist", async () => {
      const req = makeReq({ user_id: 3 }, { p_id: "25" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      const mockInvites: ProjectInvitation[] = [
        {
          inbox_id: 101,
          to_user_name: "Bob",
          to_user_avatar_seed: "seed-bob",
          to_user_profile_url: "https://example.com/bob.png",
          position: "Backend Developer",
          status: "pending",
          create_at: new Date("2026-01-15T10:00:00.000Z"),
        },
        {
          inbox_id: 102,
          to_user_name: "Carol",
          to_user_avatar_seed: "seed-carol",
          to_user_profile_url: null,
          position: "Designer",
          status: "accepted",
          create_at: new Date("2026-01-16T12:00:00.000Z"),
        },
      ];

      vi.mocked(isUserMember).mockResolvedValueOnce({ m_id: 10 });
      vi.mocked(readProjectInvitation).mockResolvedValueOnce(mockInvites);

      await getProjectInvites(req, res, next);

      expect(isUserMember).toHaveBeenCalledWith(25, 3);
      expect(readProjectInvitation).toHaveBeenCalledWith(25);
      expect(status).toHaveBeenCalledWith(200);
      expect(json).toHaveBeenCalledWith({
        ok: true,
        msg: "Get project invites success",
        data: mockInvites,
      });
      expect(next).not.toHaveBeenCalled();
    });
  });

  // ── Error Handling ────────────────────────────────────────────────────────

  describe("Error handling", () => {
    it("calls next with error when isUserMember throws", async () => {
      const req = makeReq({ user_id: 3 }, { p_id: "25" });
      const { res, status } = mockResponse();
      const next = mockNext();
      const dbError = new Error("Membership check failed");

      vi.mocked(isUserMember).mockRejectedValueOnce(dbError);

      await getProjectInvites(req, res, next);

      expect(next).toHaveBeenCalledWith(dbError);
      expect(readProjectInvitation).not.toHaveBeenCalled();
      expect(status).not.toHaveBeenCalled();
    });

    it("calls next with error when readProjectInvitation throws", async () => {
      const req = makeReq({ user_id: 3 }, { p_id: "25" });
      const { res, status } = mockResponse();
      const next = mockNext();
      const dbError = new Error("Failed to read project invitations");

      vi.mocked(isUserMember).mockResolvedValueOnce({ m_id: 10 });
      vi.mocked(readProjectInvitation).mockRejectedValueOnce(dbError);

      await getProjectInvites(req, res, next);

      expect(next).toHaveBeenCalledWith(dbError);
      expect(status).not.toHaveBeenCalled();
    });
  });
});
