import { describe, expect, it, vi, beforeEach } from "vitest";
import type { NextFunction, Request, Response } from "express";

// --- Mocks ---

vi.mock("../../../src/controllers/project/project-query.js", () => ({
  deleteProjectInvites: vi.fn(),
}));

vi.mock("../../../src/utils/query/checkOwner.js", () => ({
  isProjectOwner: vi.fn(),
}));

// --- Imports (after mocks) ---

import { deleteProjectInvites } from "../../../src/controllers/project/project-query.js";
import { isProjectOwner } from "../../../src/utils/query/checkOwner.js";
import { cancelInvitation } from "../../../src/controllers/project/project-controller.js";

// --- Helpers ---

const mockResponse = () => {
  const json = vi.fn();
  const status = vi.fn(() => ({ json }));
  return { res: { status } as unknown as Response, status, json };
};

const mockNext = () => vi.fn() as unknown as NextFunction;

const makeReq = (
  body: unknown,
  params: Record<string, string> = { p_id: "1", inbox_id: "1" },
): Request => ({ body, params }) as unknown as Request;

const mockOwner = [{ user_name: "Alice", is_owner: true }];

// --- Tests ---

describe("cancelInvitation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ── Validation ────────────────────────────────────────────────────────────

  describe("Validation", () => {
    it("returns 400 when user_id is missing", async () => {
      const req = makeReq({}, { p_id: "10", inbox_id: "5" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await cancelInvitation(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(isProjectOwner).not.toHaveBeenCalled();
      expect(deleteProjectInvites).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });

    it("returns 400 when user_id is not a positive integer", async () => {
      const req = makeReq({ user_id: 0 }, { p_id: "10", inbox_id: "5" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await cancelInvitation(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(isProjectOwner).not.toHaveBeenCalled();
      expect(deleteProjectInvites).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });

    it("returns 400 when p_id param is non-numeric", async () => {
      const req = makeReq({ user_id: 1 }, { p_id: "invalid", inbox_id: "5" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await cancelInvitation(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(isProjectOwner).not.toHaveBeenCalled();
      expect(deleteProjectInvites).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });

    it("returns 400 when p_id param is zero", async () => {
      const req = makeReq({ user_id: 1 }, { p_id: "0", inbox_id: "5" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await cancelInvitation(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(isProjectOwner).not.toHaveBeenCalled();
      expect(deleteProjectInvites).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });

    it("returns 400 when inbox_id param is non-numeric", async () => {
      const req = makeReq({ user_id: 1 }, { p_id: "10", inbox_id: "abc" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await cancelInvitation(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(isProjectOwner).not.toHaveBeenCalled();
      expect(deleteProjectInvites).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });

    it("returns 400 when inbox_id param is not positive", async () => {
      const req = makeReq({ user_id: 1 }, { p_id: "10", inbox_id: "-2" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await cancelInvitation(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(isProjectOwner).not.toHaveBeenCalled();
      expect(deleteProjectInvites).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });
  });

  // ── Authorization ─────────────────────────────────────────────────────────

  describe("Authorization", () => {
    it("returns 401 when user has no matching member row", async () => {
      const req = makeReq({ user_id: 1 }, { p_id: "15", inbox_id: "77" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      vi.mocked(isProjectOwner).mockResolvedValueOnce([]);

      await cancelInvitation(req, res, next);

      expect(isProjectOwner).toHaveBeenCalledWith(1, 15);
      expect(status).toHaveBeenCalledWith(401);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "You are not be able to edit this project",
        data: [],
      });
      expect(deleteProjectInvites).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });

    it("returns 401 when user is not the project owner", async () => {
      const req = makeReq({ user_id: 2 }, { p_id: "15", inbox_id: "77" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      vi.mocked(isProjectOwner).mockResolvedValueOnce([
        { user_name: "Bob", is_owner: false },
      ]);

      await cancelInvitation(req, res, next);

      expect(isProjectOwner).toHaveBeenCalledWith(2, 15);
      expect(status).toHaveBeenCalledWith(401);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "You are not be able to edit this project",
        data: [],
      });
      expect(deleteProjectInvites).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });
  });

  // ── Success Cases ─────────────────────────────────────────────────────────

  describe("Success", () => {
    it("cancels invitation and returns 202 when user is project owner", async () => {
      const req = makeReq({ user_id: 1 }, { p_id: "30", inbox_id: "88" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      vi.mocked(isProjectOwner).mockResolvedValueOnce(mockOwner);
      vi.mocked(deleteProjectInvites).mockResolvedValueOnce([]);

      await cancelInvitation(req, res, next);

      expect(isProjectOwner).toHaveBeenCalledWith(1, 30);
      expect(deleteProjectInvites).toHaveBeenCalledWith(30, 88);
      expect(status).toHaveBeenCalledWith(202);
      expect(json).toHaveBeenCalledWith({
        ok: true,
        msg: "Cancel invite success",
        data: [],
      });
      expect(next).not.toHaveBeenCalled();
    });
  });

  // ── Error Handling ────────────────────────────────────────────────────────

  describe("Error handling", () => {
    it("calls next with error when isProjectOwner throws", async () => {
      const req = makeReq({ user_id: 1 }, { p_id: "30", inbox_id: "88" });
      const { res, status } = mockResponse();
      const next = mockNext();
      const dbError = new Error("Owner check error");

      vi.mocked(isProjectOwner).mockRejectedValueOnce(dbError);

      await cancelInvitation(req, res, next);

      expect(next).toHaveBeenCalledWith(dbError);
      expect(deleteProjectInvites).not.toHaveBeenCalled();
      expect(status).not.toHaveBeenCalled();
    });

    it("calls next with error when deleteProjectInvites throws", async () => {
      const req = makeReq({ user_id: 1 }, { p_id: "30", inbox_id: "88" });
      const { res, status } = mockResponse();
      const next = mockNext();
      const dbError = new Error("Delete invite error");

      vi.mocked(isProjectOwner).mockResolvedValueOnce(mockOwner);
      vi.mocked(deleteProjectInvites).mockRejectedValueOnce(dbError);

      await cancelInvitation(req, res, next);

      expect(next).toHaveBeenCalledWith(dbError);
      expect(status).not.toHaveBeenCalled();
    });
  });
});
