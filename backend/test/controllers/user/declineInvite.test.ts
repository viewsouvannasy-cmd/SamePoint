import { describe, expect, it, vi, beforeEach } from "vitest";
import type { NextFunction, Request, Response } from "express";

// --- Mocks ---

vi.mock("../../../src/controllers/user/user-query.js", () => ({
  isUserGotInvite: vi.fn(),
  updateInviteStatus: vi.fn(),
}));

vi.mock("../../../src/configs/cloudinary.js", () => ({
  uploadFileToCloudinary: vi.fn(),
  destoryProfile: vi.fn(),
}));

// --- Imports (after mocks) ---

import {
  isUserGotInvite,
  updateInviteStatus,
} from "../../../src/controllers/user/user-query.js";
import { declineInvite } from "../../../src/controllers/user/user-controller.js";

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

describe("declineInvite", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ── Validation ────────────────────────────────────────────────────────────

  describe("validation", () => {
    it("returns 400 when user_id is missing", async () => {
      const req = makeReq({}, { inbox_id: "5" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await declineInvite(req, res, next);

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
      const req = makeReq({ user_id: -1 }, { inbox_id: "5" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await declineInvite(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(isUserGotInvite).not.toHaveBeenCalled();
    });

    it("returns 400 when inbox_id param is missing", async () => {
      const req = makeReq({ user_id: 1 }, {});
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await declineInvite(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(isUserGotInvite).not.toHaveBeenCalled();
    });

    it("returns 400 when inbox_id param is non-numeric", async () => {
      const req = makeReq({ user_id: 1 }, { inbox_id: "abc" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await declineInvite(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(isUserGotInvite).not.toHaveBeenCalled();
    });

    it("returns 400 when inbox_id param is zero or not an integer", async () => {
      const req = makeReq({ user_id: 1 }, { inbox_id: "1.5" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await declineInvite(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(isUserGotInvite).not.toHaveBeenCalled();
    });
  });

  // ── Decline invitation flow ───────────────────────────────────────────────

  describe("decline invitation flow", () => {
    it("returns 401 when invitation is not found for user", async () => {
      vi.mocked(isUserGotInvite).mockResolvedValueOnce([]);

      const req = makeReq({ user_id: 7 }, { inbox_id: "5" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await declineInvite(req, res, next);

      expect(isUserGotInvite).toHaveBeenCalledWith(5, 7);
      expect(updateInviteStatus).not.toHaveBeenCalled();
      expect(status).toHaveBeenCalledWith(401);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid invitation",
        data: [],
      });
      expect(next).not.toHaveBeenCalled();
    });

    it("updates invite status to declined and returns 201", async () => {
      vi.mocked(isUserGotInvite).mockResolvedValueOnce([{ p_id: 42 }]);
      vi.mocked(updateInviteStatus).mockResolvedValueOnce(undefined);

      const req = makeReq({ user_id: 7 }, { inbox_id: "5" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await declineInvite(req, res, next);

      expect(isUserGotInvite).toHaveBeenCalledWith(5, 7);
      expect(updateInviteStatus).toHaveBeenCalledWith(5, "declined");
      expect(status).toHaveBeenCalledWith(201);
      expect(json).toHaveBeenCalledWith({
        ok: true,
        msg: "declined invited success",
        data: [],
      });
      expect(next).not.toHaveBeenCalled();
    });
  });

  // ── Error handling ────────────────────────────────────────────────────────

  describe("error handling", () => {
    it("forwards unexpected errors from isUserGotInvite to next()", async () => {
      const dbError = new Error("Lookup failed");
      vi.mocked(isUserGotInvite).mockRejectedValueOnce(dbError);

      const req = makeReq({ user_id: 7 }, { inbox_id: "5" });
      const { res, status } = mockResponse();
      const next = mockNext();

      await declineInvite(req, res, next);

      expect(next).toHaveBeenCalledWith(dbError);
      expect(status).not.toHaveBeenCalled();
    });

    it("forwards unexpected errors from updateInviteStatus to next()", async () => {
      const dbError = new Error("Update failed");
      vi.mocked(isUserGotInvite).mockResolvedValueOnce([{ p_id: 42 }]);
      vi.mocked(updateInviteStatus).mockRejectedValueOnce(dbError);

      const req = makeReq({ user_id: 7 }, { inbox_id: "5" });
      const { res, status } = mockResponse();
      const next = mockNext();

      await declineInvite(req, res, next);

      expect(next).toHaveBeenCalledWith(dbError);
      expect(status).not.toHaveBeenCalled();
    });
  });
});
