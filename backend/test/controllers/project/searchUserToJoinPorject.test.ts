import { describe, expect, it, vi, beforeEach } from "vitest";
import type { NextFunction, Request, Response } from "express";

// --- Mocks ---

vi.mock("../../../src/controllers/project/project-query.js", () => ({
  readUserToJoinProject: vi.fn(),
}));

vi.mock("../../../src/utils/query/checkOwner.js", () => ({
  isProjectOwner: vi.fn(),
}));

// --- Imports (after mocks) ---

import { readUserToJoinProject } from "../../../src/controllers/project/project-query.js";
import { isProjectOwner } from "../../../src/utils/query/checkOwner.js";
import { searchUserToJoinPorject } from "../../../src/controllers/project/project-controller.js";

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

describe("searchUserToJoinPorject", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ── Validation ────────────────────────────────────────────────────────────

  describe("Validation", () => {
    it("returns 400 when user_id is missing", async () => {
      const req = makeReq({ search: "john" }, { p_id: "10" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await searchUserToJoinPorject(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(isProjectOwner).not.toHaveBeenCalled();
      expect(readUserToJoinProject).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });

    it("returns 400 when user_id is not a positive integer", async () => {
      const req = makeReq({ user_id: -3, search: "john" }, { p_id: "10" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await searchUserToJoinPorject(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(isProjectOwner).not.toHaveBeenCalled();
    });

    it("returns 400 when p_id param is invalid", async () => {
      const req = makeReq({ user_id: 1, search: "john" }, { p_id: "abc" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await searchUserToJoinPorject(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(isProjectOwner).not.toHaveBeenCalled();
    });

    it("returns 400 when search is missing", async () => {
      const req = makeReq({ user_id: 1 }, { p_id: "10" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await searchUserToJoinPorject(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Please provide the content to search",
        data: [],
      });
      expect(isProjectOwner).not.toHaveBeenCalled();
    });

    it("returns 400 when search is not a string", async () => {
      const req = makeReq({ user_id: 1, search: 999 }, { p_id: "10" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await searchUserToJoinPorject(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Please provide the content to search",
        data: [],
      });
      expect(isProjectOwner).not.toHaveBeenCalled();
    });
  });

  // ── Empty Search Query ────────────────────────────────────────────────────

  describe("Empty search query", () => {
    it("returns 200 with empty data and skips owner check and DB query when search is empty", async () => {
      const req = makeReq({ user_id: 1, search: "" }, { p_id: "10" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await searchUserToJoinPorject(req, res, next);

      expect(status).toHaveBeenCalledWith(200);
      expect(json).toHaveBeenCalledWith({
        ok: true,
        msg: "Search success",
        data: [],
      });
      expect(isProjectOwner).not.toHaveBeenCalled();
      expect(readUserToJoinProject).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });

    it("returns 200 with empty data when search is only whitespace", async () => {
      const req = makeReq({ user_id: 1, search: "   " }, { p_id: "10" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await searchUserToJoinPorject(req, res, next);

      expect(status).toHaveBeenCalledWith(200);
      expect(json).toHaveBeenCalledWith({
        ok: true,
        msg: "Search success",
        data: [],
      });
      expect(isProjectOwner).not.toHaveBeenCalled();
      expect(readUserToJoinProject).not.toHaveBeenCalled();
    });
  });

  // ── Authorization ─────────────────────────────────────────────────────────

  describe("Authorization", () => {
    it("returns 401 when user is not the project owner", async () => {
      const req = makeReq({ user_id: 2, search: "alice" }, { p_id: "15" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      vi.mocked(isProjectOwner).mockResolvedValueOnce(false);

      await searchUserToJoinPorject(req, res, next);

      expect(isProjectOwner).toHaveBeenCalledWith(2, 15);
      expect(status).toHaveBeenCalledWith(401);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "You are not be able to edit this project",
        data: [],
      });
      expect(readUserToJoinProject).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });
  });

  // ── Success Cases ─────────────────────────────────────────────────────────

  describe("Success", () => {
    it("trims, lowercases search term and returns matching users not in project", async () => {
      const req = makeReq(
        { user_id: 1, search: "  Alice  " },
        { p_id: "20" },
      );
      const { res, status, json } = mockResponse();
      const next = mockNext();

      const mockUsers = [
        { user_id: 10, user_name: "Alice", avatar_seed: "seed-alice" },
        { user_id: 11, user_name: "Alice Cooper", avatar_seed: "seed-cooper" },
      ];

      vi.mocked(isProjectOwner).mockResolvedValueOnce(true);
      vi.mocked(readUserToJoinProject).mockResolvedValueOnce(mockUsers);

      await searchUserToJoinPorject(req, res, next);

      expect(isProjectOwner).toHaveBeenCalledWith(1, 20);
      expect(readUserToJoinProject).toHaveBeenCalledWith(20, "alice");
      expect(status).toHaveBeenCalledWith(200);
      expect(json).toHaveBeenCalledWith({
        ok: true,
        msg: "Search success",
        data: mockUsers,
      });
      expect(next).not.toHaveBeenCalled();
    });

    it("returns empty array when no eligible users match", async () => {
      const req = makeReq({ user_id: 1, search: "nobody" }, { p_id: "20" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      vi.mocked(isProjectOwner).mockResolvedValueOnce(true);
      vi.mocked(readUserToJoinProject).mockResolvedValueOnce([]);

      await searchUserToJoinPorject(req, res, next);

      expect(readUserToJoinProject).toHaveBeenCalledWith(20, "nobody");
      expect(status).toHaveBeenCalledWith(200);
      expect(json).toHaveBeenCalledWith({
        ok: true,
        msg: "Search success",
        data: [],
      });
      expect(next).not.toHaveBeenCalled();
    });
  });

  // ── Error Handling ────────────────────────────────────────────────────────

  describe("Error handling", () => {
    it("calls next with error when isProjectOwner throws", async () => {
      const req = makeReq({ user_id: 1, search: "alice" }, { p_id: "20" });
      const { res, status } = mockResponse();
      const next = mockNext();
      const dbError = new Error("Owner check error");

      vi.mocked(isProjectOwner).mockRejectedValueOnce(dbError);

      await searchUserToJoinPorject(req, res, next);

      expect(next).toHaveBeenCalledWith(dbError);
      expect(readUserToJoinProject).not.toHaveBeenCalled();
      expect(status).not.toHaveBeenCalled();
    });

    it("calls next with error when readUserToJoinProject throws", async () => {
      const req = makeReq({ user_id: 1, search: "alice" }, { p_id: "20" });
      const { res, status } = mockResponse();
      const next = mockNext();
      const dbError = new Error("Failed to search users");

      vi.mocked(isProjectOwner).mockResolvedValueOnce(true);
      vi.mocked(readUserToJoinProject).mockRejectedValueOnce(dbError);

      await searchUserToJoinPorject(req, res, next);

      expect(next).toHaveBeenCalledWith(dbError);
      expect(status).not.toHaveBeenCalled();
    });
  });
});
