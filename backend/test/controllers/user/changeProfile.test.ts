import { describe, expect, it, vi, beforeEach } from "vitest";
import type { NextFunction, Request, Response } from "express";
import type { UploadApiResponse } from "cloudinary";
import type {} from "multer";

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
import { uploadFileToCloudinary } from "../../../src/configs/cloudinary.js";
import { changeProfile } from "../../../src/controllers/user/user-controller.js";

// --- Helpers ---

const mockResponse = () => {
  const json = vi.fn();
  const status = vi.fn(() => ({ json }));
  return { res: { status } as unknown as Response, status, json };
};

const mockNext = () => vi.fn() as unknown as NextFunction;

const makeFile = (
  overrides: Partial<Express.Multer.File> = {},
): Express.Multer.File =>
  ({
    fieldname: "new_profile",
    originalname: "avatar.png",
    encoding: "7bit",
    mimetype: "image/png",
    buffer: Buffer.from("image-bytes"),
    size: 1024,
    ...overrides,
  }) as unknown as Express.Multer.File;

const makeReq = (body: unknown, file?: unknown): Request =>
  ({ body, file }) as unknown as Request;

// --- Tests ---

describe("changeProfile", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ── Validation ────────────────────────────────────────────────────────────

  describe("validation", () => {
    it("returns 400 when user_id is missing", async () => {
      const req = makeReq({}, makeFile());
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await changeProfile(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: expect.any(String),
        data: [],
      });
      expect(uploadFileToCloudinary).not.toHaveBeenCalled();
      expect(updateUserProfileUrl).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });

    it("returns 400 when user_id is not a positive integer", async () => {
      const req = makeReq({ user_id: 0 }, makeFile());
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await changeProfile(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(uploadFileToCloudinary).not.toHaveBeenCalled();
    });

    it("returns 400 when file is missing", async () => {
      const req = makeReq({ user_id: 1 });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await changeProfile(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: expect.any(String),
        data: [],
      });
      expect(uploadFileToCloudinary).not.toHaveBeenCalled();
    });

    it("returns 400 when fieldname is not new_profile", async () => {
      const req = makeReq(
        { user_id: 1 },
        makeFile({ fieldname: "wrong_field" }),
      );
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await changeProfile(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: expect.any(String),
        data: [],
      });
      expect(uploadFileToCloudinary).not.toHaveBeenCalled();
    });

    it("returns 400 when mimetype is not allowed", async () => {
      const req = makeReq({ user_id: 1 }, makeFile({ mimetype: "image/gif" }));
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await changeProfile(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: expect.any(String),
        data: [],
      });
      expect(uploadFileToCloudinary).not.toHaveBeenCalled();
    });

    it("returns 400 when buffer is not a Buffer instance", async () => {
      const req = makeReq(
        { user_id: 1 },
        makeFile({ buffer: "not-a-buffer" as unknown as Buffer }),
      );
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await changeProfile(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: expect.any(String),
        data: [],
      });
      expect(uploadFileToCloudinary).not.toHaveBeenCalled();
    });

    it("returns 400 when file size is 0", async () => {
      const req = makeReq({ user_id: 1 }, makeFile({ size: 0 }));
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await changeProfile(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "File is empty",
        data: [],
      });
      expect(uploadFileToCloudinary).not.toHaveBeenCalled();
    });

    it("returns 400 when file size exceeds 5MB", async () => {
      const req = makeReq(
        { user_id: 1 },
        makeFile({ size: 5 * 1024 * 1024 + 1 }),
      );
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await changeProfile(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Maximum size is 5MB",
        data: [],
      });
      expect(uploadFileToCloudinary).not.toHaveBeenCalled();
    });
  });

  // ── Upload & update flow ──────────────────────────────────────────────────

  describe("change profile flow", () => {
    it("uploads profile image, updates database url, and returns 202", async () => {
      const secureUrl = "https://res.cloudinary.com/demo/image/upload/user_1.png";
      vi.mocked(uploadFileToCloudinary).mockResolvedValueOnce({
        secure_url: secureUrl,
      } as UploadApiResponse);
      vi.mocked(updateUserProfileUrl).mockResolvedValueOnce(undefined);

      const file = makeFile();
      const req = makeReq({ user_id: 1 }, file);
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await changeProfile(req, res, next);

      expect(uploadFileToCloudinary).toHaveBeenCalledWith(file.buffer, 1);
      expect(updateUserProfileUrl).toHaveBeenCalledWith(1, secureUrl);
      expect(status).toHaveBeenCalledWith(202);
      expect(json).toHaveBeenCalledWith({
        ok: true,
        msg: "Change profile success",
        data: 1,
      });
      expect(next).not.toHaveBeenCalled();
    });

    it.each(["image/jpeg", "image/png", "image/webp"] as const)(
      "accepts %s mimetype and exact 5MB file size",
      async (mimetype) => {
        vi.mocked(uploadFileToCloudinary).mockResolvedValueOnce({
          secure_url: "https://example.com/p.jpg",
        } as UploadApiResponse);
        vi.mocked(updateUserProfileUrl).mockResolvedValueOnce(undefined);

        const file = makeFile({ mimetype, size: 5 * 1024 * 1024 });
        const req = makeReq({ user_id: 3 }, file);
        const { res, status } = mockResponse();
        const next = mockNext();

        await changeProfile(req, res, next);

        expect(status).toHaveBeenCalledWith(202);
        expect(next).not.toHaveBeenCalled();
      },
    );
  });

  // ── Error handling ────────────────────────────────────────────────────────

  describe("error handling", () => {
    it("forwards cloudinary upload errors to next() without updating database", async () => {
      const uploadError = new Error("Cloudinary upload failed");
      vi.mocked(uploadFileToCloudinary).mockRejectedValueOnce(uploadError);

      const req = makeReq({ user_id: 1 }, makeFile());
      const { res, status } = mockResponse();
      const next = mockNext();

      await changeProfile(req, res, next);

      expect(updateUserProfileUrl).not.toHaveBeenCalled();
      expect(next).toHaveBeenCalledWith(uploadError);
      expect(status).not.toHaveBeenCalled();
    });

    it("forwards database update errors to next()", async () => {
      const dbError = new Error("DB update failed");
      vi.mocked(uploadFileToCloudinary).mockResolvedValueOnce({
        secure_url: "https://example.com/u.png",
      } as UploadApiResponse);
      vi.mocked(updateUserProfileUrl).mockRejectedValueOnce(dbError);

      const req = makeReq({ user_id: 1 }, makeFile());
      const { res, status } = mockResponse();
      const next = mockNext();

      await changeProfile(req, res, next);

      expect(next).toHaveBeenCalledWith(dbError);
      expect(status).not.toHaveBeenCalled();
    });
  });
});
