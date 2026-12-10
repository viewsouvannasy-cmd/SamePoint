import { describe, expect, it, vi, beforeEach } from "vitest";
import type { NextFunction, Request, Response } from "express";

// --- Mocks ---

vi.mock("../../../src/controllers/project/project-query.js", () => ({
  readArchiveProject: vi.fn(),
}));

// --- Imports (after mocks) ---

import { readArchiveProject } from "../../../src/controllers/project/project-query.js";
import { getArchiveProject } from "../../../src/controllers/project/project-controller.js";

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

describe("getArchiveProject", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ── Validation ────────────────────────────────────────────────────────────

  describe("Validation", () => {
    it("returns 400 when user_id is missing", async () => {
      const req = makeReq({});
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await getArchiveProject(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(readArchiveProject).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });

    it("returns 400 when req.body is undefined", async () => {
      const req = makeReq(undefined);
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await getArchiveProject(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: expect.any(String),
        data: [],
      });
      expect(readArchiveProject).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });

    it("returns 400 when user_id is negative", async () => {
      const req = makeReq({ user_id: -5 });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await getArchiveProject(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(readArchiveProject).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });

    it("returns 400 when user_id is zero", async () => {
      const req = makeReq({ user_id: 0 });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await getArchiveProject(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(readArchiveProject).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });

    it("returns 400 when user_id is a float", async () => {
      const req = makeReq({ user_id: 1.5 });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await getArchiveProject(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(readArchiveProject).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });

    it("returns 400 when user_id is a string", async () => {
      const req = makeReq({ user_id: "1" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await getArchiveProject(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(readArchiveProject).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });
  });

  // ── Success Cases ─────────────────────────────────────────────────────────

  describe("Success", () => {
    it("fetches and returns archived projects for valid user_id", async () => {
      const req = makeReq({ user_id: 1 });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      const mockArchivedProjects = [
        { p_id: 101, project_name: "Archived Alpha", describe: "Old project 1" },
        { p_id: 102, project_name: "Archived Beta", describe: "Old project 2" },
      ];

      vi.mocked(readArchiveProject).mockResolvedValueOnce(
        mockArchivedProjects as never,
      );

      await getArchiveProject(req, res, next);

      expect(readArchiveProject).toHaveBeenCalledWith(1);
      expect(status).toHaveBeenCalledWith(200);
      expect(json).toHaveBeenCalledWith({
        ok: true,
        msg: "Get archive project success",
        data: mockArchivedProjects,
      });
      expect(next).not.toHaveBeenCalled();
    });

    it("returns empty array when user has no archived projects", async () => {
      const req = makeReq({ user_id: 2 });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      vi.mocked(readArchiveProject).mockResolvedValueOnce([]);

      await getArchiveProject(req, res, next);

      expect(readArchiveProject).toHaveBeenCalledWith(2);
      expect(status).toHaveBeenCalledWith(200);
      expect(json).toHaveBeenCalledWith({
        ok: true,
        msg: "Get archive project success",
        data: [],
      });
      expect(next).not.toHaveBeenCalled();
    });
  });

  // ── Error Handling ────────────────────────────────────────────────────────

  describe("Error handling", () => {
    it("calls next with error when readArchiveProject throws", async () => {
      const req = makeReq({ user_id: 1 });
      const { res, status } = mockResponse();
      const next = mockNext();
      const dbError = new Error("Failed to read archive projects");

      vi.mocked(readArchiveProject).mockRejectedValueOnce(dbError);

      await getArchiveProject(req, res, next);

      expect(readArchiveProject).toHaveBeenCalledWith(1);
      expect(next).toHaveBeenCalledWith(dbError);
      expect(status).not.toHaveBeenCalled();
    });
  });
});
