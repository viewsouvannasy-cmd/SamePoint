import { describe, expect, it, vi, beforeEach } from "vitest";
import type { NextFunction, Request, Response } from "express";

// --- Mocks ---

vi.mock("../../../src/controllers/user/user-query.js", () => ({
  updateUserProfileUrl: vi.fn(),
}));

vi.mock("../../../src/configs/cloudinary.js", () => ({
  uploadFileToCloudinary: vi.fn(),
  destoryProfile: vi.fn(),
}));

// --- Imports (after mocks) ---

import { updateUserProfileUrl } from "../../../src/controllers/user/user-query.js";
import { destoryProfile } from "../../../src/configs/cloudinary.js";
import { removeProfile } from "../../../src/controllers/user/user-controller.js";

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

describe("removeProfile", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ── Validation ────────────────────────────────────────────────────────────

  describe("validation", () => {
    it("returns 401 when user_id is missing", async () => {
      const req = makeReq({});
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await removeProfile(req, res, next);

      expect(status).toHaveBeenCalledWith(401);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: expect.any(String),
        data: [],
      });
      expect(destoryProfile).not.toHaveBeenCalled();
      expect(updateUserProfileUrl).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });

    it("returns 401 when user_id is a string", async () => {
      const req = makeReq({ user_id: "1" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await removeProfile(req, res, next);

      expect(status).toHaveBeenCalledWith(401);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(destoryProfile).not.toHaveBeenCalled();
    });

    it("returns 401 when user_id is zero or negative", async () => {
      const req = makeReq({ user_id: -2 });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await removeProfile(req, res, next);

      expect(status).toHaveBeenCalledWith(401);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(destoryProfile).not.toHaveBeenCalled();
    });

    it("returns 401 when user_id is not an integer", async () => {
      const req = makeReq({ user_id: 2.5 });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await removeProfile(req, res, next);

      expect(status).toHaveBeenCalledWith(401);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(destoryProfile).not.toHaveBeenCalled();
    });
  });

  // ── Remove profile flow ───────────────────────────────────────────────────

  describe("remove profile flow", () => {
    it("destroys cloudinary profile, sets profile_url to null, and returns 202", async () => {
      vi.mocked(destoryProfile).mockResolvedValueOnce(undefined);
      vi.mocked(updateUserProfileUrl).mockResolvedValueOnce(undefined);

      const req = makeReq({ user_id: 12 });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await removeProfile(req, res, next);

      expect(destoryProfile).toHaveBeenCalledWith(12);
      expect(updateUserProfileUrl).toHaveBeenCalledWith(12, null);
      expect(status).toHaveBeenCalledWith(202);
      expect(json).toHaveBeenCalledWith({
        ok: true,
        msg: "Remove profile success",
        data: [],
      });
      expect(next).not.toHaveBeenCalled();
    });
  });

  // ── Error handling ────────────────────────────────────────────────────────

  describe("error handling", () => {
    it("forwards cloudinary errors to next() without updating database", async () => {
      const cloudError = new Error("Cloudinary destroy failed");
      vi.mocked(destoryProfile).mockRejectedValueOnce(cloudError);

      const req = makeReq({ user_id: 12 });
      const { res, status } = mockResponse();
      const next = mockNext();

      await removeProfile(req, res, next);

      expect(updateUserProfileUrl).not.toHaveBeenCalled();
      expect(next).toHaveBeenCalledWith(cloudError);
      expect(status).not.toHaveBeenCalled();
    });

    it("forwards database errors to next()", async () => {
      const dbError = new Error("DB update failed");
      vi.mocked(destoryProfile).mockResolvedValueOnce(undefined);
      vi.mocked(updateUserProfileUrl).mockRejectedValueOnce(dbError);

      const req = makeReq({ user_id: 12 });
      const { res, status } = mockResponse();
      const next = mockNext();

      await removeProfile(req, res, next);

      expect(next).toHaveBeenCalledWith(dbError);
      expect(status).not.toHaveBeenCalled();
    });
  });
});
