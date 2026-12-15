import { describe, expect, it, vi, beforeEach } from "vitest";
import type { NextFunction, Request, Response } from "express";

// --- Mocks ---

vi.mock("../../../../src/controllers/auth/auth-query.js", () => ({
  writeUpdateExpoPushToken: vi.fn(),
}));

// --- Imports (after mocks) ---

import { writeUpdateExpoPushToken } from "../../../../src/controllers/auth/auth-query.js";
import { updateExpoPushToken } from "../../../../src/controllers/auth/auth-controller-mobile.js";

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

describe("updateExpoPushToken", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ── Validation ────────────────────────────────────────────────────────────

  describe("validation", () => {
    it("returns 400 when user_id is missing", async () => {
      const req = makeReq({ expo_push_token: "ExponentPushToken[abc123]" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await updateExpoPushToken(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: expect.any(String),
        data: [],
      });
      expect(writeUpdateExpoPushToken).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });

    it("returns 400 when user_id is not a positive integer", async () => {
      const req = makeReq({
        user_id: 0,
        expo_push_token: "ExponentPushToken[abc123]",
      });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await updateExpoPushToken(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(writeUpdateExpoPushToken).not.toHaveBeenCalled();
    });

    it("returns 400 when user_id is a string or float", async () => {
      const req = makeReq({
        user_id: "10",
        expo_push_token: "ExponentPushToken[abc123]",
      });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await updateExpoPushToken(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(writeUpdateExpoPushToken).not.toHaveBeenCalled();
    });

    it("returns 400 when expo_push_token is missing", async () => {
      const req = makeReq({ user_id: 1 });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await updateExpoPushToken(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: expect.any(String),
        data: [],
      });
      expect(writeUpdateExpoPushToken).not.toHaveBeenCalled();
    });

    it("returns 400 when expo_push_token is not a string", async () => {
      const req = makeReq({ user_id: 1, expo_push_token: 12345 });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await updateExpoPushToken(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: expect.any(String),
        data: [],
      });
      expect(writeUpdateExpoPushToken).not.toHaveBeenCalled();
    });

    it.each([
      "",
      "invalid-token",
      "ExponentPushToken[]",
      "ExponentPushToken[abc$123]",
      "OtherPushToken[abc123]",
    ])(
      "returns 400 for invalid expo_push_token format: %s",
      async (expo_push_token) => {
        const req = makeReq({ user_id: 1, expo_push_token });
        const { res, status, json } = mockResponse();
        const next = mockNext();

        await updateExpoPushToken(req, res, next);

        expect(status).toHaveBeenCalledWith(400);
        expect(json).toHaveBeenCalledWith({
          ok: false,
          msg: "Invalid Expo push token format",
          data: [],
        });
        expect(writeUpdateExpoPushToken).not.toHaveBeenCalled();
        expect(next).not.toHaveBeenCalled();
      },
    );
  });

  // ── Update push token flow ────────────────────────────────────────────────

  describe("update expo push token flow", () => {
    it("updates token with ExponentPushToken format and returns 202", async () => {
      vi.mocked(writeUpdateExpoPushToken).mockResolvedValueOnce(undefined);

      const req = makeReq({
        user_id: 7,
        expo_push_token: "ExponentPushToken[abc_123-XYZ]",
      });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await updateExpoPushToken(req, res, next);

      expect(writeUpdateExpoPushToken).toHaveBeenCalledWith(
        7,
        "ExponentPushToken[abc_123-XYZ]",
      );
      expect(status).toHaveBeenCalledWith(202);
      expect(json).toHaveBeenCalledWith({
        ok: true,
        msg: "Update expo push token success",
        data: [],
      });
      expect(next).not.toHaveBeenCalled();
    });

    it("accepts ExpoPushToken format and trims whitespace", async () => {
      vi.mocked(writeUpdateExpoPushToken).mockResolvedValueOnce(undefined);

      const req = makeReq({
        user_id: 15,
        expo_push_token: "  ExpoPushToken[token_99-ab]  ",
      });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await updateExpoPushToken(req, res, next);

      expect(writeUpdateExpoPushToken).toHaveBeenCalledWith(
        15,
        "ExpoPushToken[token_99-ab]",
      );
      expect(status).toHaveBeenCalledWith(202);
      expect(json).toHaveBeenCalledWith({
        ok: true,
        msg: "Update expo push token success",
        data: [],
      });
      expect(next).not.toHaveBeenCalled();
    });
  });

  // ── Error handling ────────────────────────────────────────────────────────

  describe("error handling", () => {
    it("forwards unexpected database errors to next()", async () => {
      const dbError = new Error("DB update failed");
      vi.mocked(writeUpdateExpoPushToken).mockRejectedValueOnce(dbError);

      const req = makeReq({
        user_id: 7,
        expo_push_token: "ExponentPushToken[abc123]",
      });
      const { res, status } = mockResponse();
      const next = mockNext();

      await updateExpoPushToken(req, res, next);

      expect(next).toHaveBeenCalledWith(dbError);
      expect(status).not.toHaveBeenCalled();
    });
  });
});
