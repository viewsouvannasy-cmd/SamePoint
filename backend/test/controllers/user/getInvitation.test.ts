import { describe, expect, it, vi, beforeEach } from "vitest";
import type { NextFunction, Request, Response } from "express";

// --- Mocks ---

vi.mock("../../../src/controllers/user/user-query.js", () => ({
  getInviteData: vi.fn(),
}));

vi.mock("../../../src/configs/cloudinary.js", () => ({
  uploadFileToCloudinary: vi.fn(),
  destoryProfile: vi.fn(),
}));

// --- Imports (after mocks) ---

import { getInviteData } from "../../../src/controllers/user/user-query.js";
import { getInvitation } from "../../../src/controllers/user/user-controller.js";
import type { InboxInvite } from "../../../src/types/query.js";

// --- Helpers ---

const mockResponse = () => {
  const json = vi.fn();
  const status = vi.fn(() => ({ json }));
  return { res: { status } as unknown as Response, status, json };
};

const mockNext = () => vi.fn() as unknown as NextFunction;

const makeReq = (body: unknown): Request =>
  ({ body }) as unknown as Request;

// --- Tests ---

describe("getInvitation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ── Validation ────────────────────────────────────────────────────────────

  describe("validation", () => {
    it("returns 401 when user_id is missing", async () => {
      const req = makeReq({});
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await getInvitation(req, res, next);

      expect(status).toHaveBeenCalledWith(401);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: expect.any(String),
        data: [],
      });
      expect(getInviteData).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });

    it("returns 401 when user_id is a string", async () => {
      const req = makeReq({ user_id: "1" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await getInvitation(req, res, next);

      expect(status).toHaveBeenCalledWith(401);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(getInviteData).not.toHaveBeenCalled();
    });

    it("returns 401 when user_id is zero or negative", async () => {
      const req = makeReq({ user_id: 0 });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await getInvitation(req, res, next);

      expect(status).toHaveBeenCalledWith(401);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(getInviteData).not.toHaveBeenCalled();
    });

    it("returns 401 when user_id is not an integer", async () => {
      const req = makeReq({ user_id: 1.5 });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await getInvitation(req, res, next);

      expect(status).toHaveBeenCalledWith(401);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(getInviteData).not.toHaveBeenCalled();
    });
  });

  // ── Invitation lookup & response ──────────────────────────────────────────

  describe("invitation lookup", () => {
    it("returns 200 with empty array when user has no invitations", async () => {
      vi.mocked(getInviteData).mockResolvedValueOnce([]);

      const req = makeReq({ user_id: 10 });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await getInvitation(req, res, next);

      expect(getInviteData).toHaveBeenCalledWith(10);
      expect(status).toHaveBeenCalledWith(200);
      expect(json).toHaveBeenCalledWith({
        ok: true,
        msg: "Get invite data success",
        data: [],
      });
      expect(next).not.toHaveBeenCalled();
    });

    it("returns 200 with invitation list when invitations exist", async () => {
      const invites = [
        {
          inbox_id: 1,
          p_id: 20,
          project_name: "SamePoint",
          user_send_invite_name: "Alice",
          user_send_invite_seed: "seed_alice",
          user_send_invite_profile_url: null,
          position: "Frontend Developer",
          status: "pending",
          creaet_at: new Date("2026-01-01T00:00:00Z"),
        },
      ] as InboxInvite[];
      vi.mocked(getInviteData).mockResolvedValueOnce(invites);

      const req = makeReq({ user_id: 10 });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await getInvitation(req, res, next);

      expect(getInviteData).toHaveBeenCalledWith(10);
      expect(status).toHaveBeenCalledWith(200);
      expect(json).toHaveBeenCalledWith({
        ok: true,
        msg: "Get invite data success",
        data: invites,
      });
      expect(next).not.toHaveBeenCalled();
    });
  });

  // ── Error handling ────────────────────────────────────────────────────────

  describe("error handling", () => {
    it("forwards unexpected errors to next()", async () => {
      const dbError = new Error("DB error");
      vi.mocked(getInviteData).mockRejectedValueOnce(dbError);

      const req = makeReq({ user_id: 10 });
      const { res, status } = mockResponse();
      const next = mockNext();

      await getInvitation(req, res, next);

      expect(next).toHaveBeenCalledWith(dbError);
      expect(status).not.toHaveBeenCalled();
    });
  });
});
