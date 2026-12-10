import { describe, expect, it, vi, beforeEach } from "vitest";
import type { NextFunction, Request, Response } from "express";

// --- Mocks ---

vi.mock("../../../src/controllers/project/project-query.js", () => ({
  readSearchArchiveProject: vi.fn(),
}));

// --- Imports (after mocks) ---

import { readSearchArchiveProject } from "../../../src/controllers/project/project-query.js";
import { searchArchiveProject } from "../../../src/controllers/project/project-controller.js";

// --- Helpers ---

const mockResponse = () => {
  const json = vi.fn();
  const status = vi.fn(() => ({ json }));
  return { res: { status } as unknown as Response, status, json };
};

const mockNext = () => vi.fn() as unknown as NextFunction;

const makeReq = (body: unknown): Request =>
  ({ body } as unknown as Request);

// --- Tests ---

describe("searchArchiveProject", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ── Validation ────────────────────────────────────────────────────────────

  describe("Validation", () => {
    it("returns 400 when user_id is missing", async () => {
      const req = makeReq({ search: "alpha" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await searchArchiveProject(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: expect.any(String),
        data: [],
      });
      expect(readSearchArchiveProject).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });

    it("returns 400 when user_id is not a positive integer", async () => {
      const req = makeReq({ user_id: -2, search: "alpha" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await searchArchiveProject(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(readSearchArchiveProject).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });

    it("returns 400 when search is missing", async () => {
      const req = makeReq({ user_id: 1 });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await searchArchiveProject(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: expect.any(String),
        data: [],
      });
      expect(readSearchArchiveProject).not.toHaveBeenCalled();
    });

    it("returns 400 when search is not a string", async () => {
      const req = makeReq({ user_id: 1, search: 123 });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await searchArchiveProject(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: expect.any(String),
        data: [],
      });
      expect(readSearchArchiveProject).not.toHaveBeenCalled();
    });
  });

  // ── Empty Search Query ────────────────────────────────────────────────────

  describe("Empty search query", () => {
    it("returns 200 with empty data and skips DB query when search is empty string", async () => {
      const req = makeReq({ user_id: 1, search: "" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await searchArchiveProject(req, res, next);

      expect(status).toHaveBeenCalledWith(200);
      expect(json).toHaveBeenCalledWith({
        ok: true,
        msg: "Search archive project success",
        data: [],
      });
      expect(readSearchArchiveProject).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });

    it("returns 200 with empty data when search is only whitespace", async () => {
      const req = makeReq({ user_id: 1, search: "   \t  " });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await searchArchiveProject(req, res, next);

      expect(status).toHaveBeenCalledWith(200);
      expect(json).toHaveBeenCalledWith({
        ok: true,
        msg: "Search archive project success",
        data: [],
      });
      expect(readSearchArchiveProject).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });
  });

  // ── Success Cases ─────────────────────────────────────────────────────────

  describe("Success", () => {
    it("trims, lowercases search term and returns matching archived projects", async () => {
      const req = makeReq({ user_id: 1, search: "  Archive ALPHA  " });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      const mockResults = [
        { p_id: 101, project_name: "Archive Alpha", describe: "Archived 1" },
      ];

      vi.mocked(readSearchArchiveProject).mockResolvedValueOnce(
        mockResults as never,
      );

      await searchArchiveProject(req, res, next);

      expect(readSearchArchiveProject).toHaveBeenCalledWith(1, "archive alpha");
      expect(status).toHaveBeenCalledWith(200);
      expect(json).toHaveBeenCalledWith({
        ok: true,
        msg: "Search archive project success",
        data: mockResults,
      });
      expect(next).not.toHaveBeenCalled();
    });

    it("returns empty array when no archived projects match", async () => {
      const req = makeReq({ user_id: 2, search: "nonexistent" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      vi.mocked(readSearchArchiveProject).mockResolvedValueOnce([]);

      await searchArchiveProject(req, res, next);

      expect(readSearchArchiveProject).toHaveBeenCalledWith(2, "nonexistent");
      expect(status).toHaveBeenCalledWith(200);
      expect(json).toHaveBeenCalledWith({
        ok: true,
        msg: "Search archive project success",
        data: [],
      });
      expect(next).not.toHaveBeenCalled();
    });
  });

  // ── Error Handling ────────────────────────────────────────────────────────

  describe("Error handling", () => {
    it("calls next with error when readSearchArchiveProject throws", async () => {
      const req = makeReq({ user_id: 1, search: "alpha" });
      const { res, status } = mockResponse();
      const next = mockNext();
      const dbError = new Error("Database error searching archive projects");

      vi.mocked(readSearchArchiveProject).mockRejectedValueOnce(dbError);

      await searchArchiveProject(req, res, next);

      expect(next).toHaveBeenCalledWith(dbError);
      expect(status).not.toHaveBeenCalled();
    });
  });
});
