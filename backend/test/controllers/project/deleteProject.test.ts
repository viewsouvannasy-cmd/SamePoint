import { describe, expect, it, vi, beforeEach } from "vitest";
import type { NextFunction, Request, Response } from "express";

// --- Mocks ---

vi.mock("../../../src/controllers/project/project-query.js", () => ({
  removeProject: vi.fn(),
  removeAllProjectMembers: vi.fn(),
  removeAllProjectInboxs: vi.fn(),
  removeAllProjectTasks: vi.fn(),
  removeAllProjectChats: vi.fn(),
}));

vi.mock("../../../src/utils/query/checkOwner.js", () => ({
  isProjectOwner: vi.fn(),
}));

// --- Imports (after mocks) ---

import {
  removeProject,
  removeAllProjectMembers,
  removeAllProjectInboxs,
  removeAllProjectTasks,
  removeAllProjectChats,
} from "../../../src/controllers/project/project-query.js";
import { isProjectOwner } from "../../../src/utils/query/checkOwner.js";
import { deleteProject } from "../../../src/controllers/project/project-controller.js";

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

describe("deleteProject", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ── Validation ────────────────────────────────────────────────────────────

  describe("Validation", () => {
    it("returns 400 when user_id is missing", async () => {
      const req = makeReq({}, { p_id: "10" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await deleteProject(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(isProjectOwner).not.toHaveBeenCalled();
      expect(removeProject).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });

    it("returns 400 when user_id is not a positive integer", async () => {
      const req = makeReq({ user_id: 0 }, { p_id: "10" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await deleteProject(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(isProjectOwner).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });

    it("returns 400 when p_id param is invalid (non-numeric)", async () => {
      const req = makeReq({ user_id: 1 }, { p_id: "abc" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await deleteProject(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(isProjectOwner).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });

    it("returns 400 when p_id param is not positive", async () => {
      const req = makeReq({ user_id: 1 }, { p_id: "-3" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await deleteProject(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(isProjectOwner).not.toHaveBeenCalled();
    });
  });

  // ── Authorization ─────────────────────────────────────────────────────────

  describe("Authorization", () => {
    it("returns 401 when user is not the project owner", async () => {
      const req = makeReq({ user_id: 2 }, { p_id: "15" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      vi.mocked(isProjectOwner).mockResolvedValueOnce(false);

      await deleteProject(req, res, next);

      expect(isProjectOwner).toHaveBeenCalledWith(2, 15);
      expect(status).toHaveBeenCalledWith(401);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "You are not be able to delete this project",
        data: [],
      });
      expect(removeProject).not.toHaveBeenCalled();
      expect(removeAllProjectMembers).not.toHaveBeenCalled();
      expect(removeAllProjectInboxs).not.toHaveBeenCalled();
      expect(removeAllProjectTasks).not.toHaveBeenCalled();
      expect(removeAllProjectChats).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });
  });

  // ── Success Cases ─────────────────────────────────────────────────────────

  describe("Success", () => {
    it("deletes project and all related records and returns 200 when user is owner", async () => {
      const req = makeReq({ user_id: 1 }, { p_id: "42" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      vi.mocked(isProjectOwner).mockResolvedValueOnce(true);
      vi.mocked(removeProject).mockResolvedValueOnce();
      vi.mocked(removeAllProjectMembers).mockResolvedValueOnce();
      vi.mocked(removeAllProjectInboxs).mockResolvedValueOnce();
      vi.mocked(removeAllProjectTasks).mockResolvedValueOnce();
      vi.mocked(removeAllProjectChats).mockResolvedValueOnce();

      await deleteProject(req, res, next);

      expect(isProjectOwner).toHaveBeenCalledWith(1, 42);
      expect(removeProject).toHaveBeenCalledWith(42);
      expect(removeAllProjectMembers).toHaveBeenCalledWith(42);
      expect(removeAllProjectInboxs).toHaveBeenCalledWith(42);
      expect(removeAllProjectTasks).toHaveBeenCalledWith(42);
      expect(removeAllProjectChats).toHaveBeenCalledWith(42);
      expect(status).toHaveBeenCalledWith(200);
      expect(json).toHaveBeenCalledWith({
        ok: true,
        msg: "Delete project success",
        data: [],
      });
      expect(next).not.toHaveBeenCalled();
    });
  });

  // ── Error Handling ────────────────────────────────────────────────────────

  describe("Error handling", () => {
    it("calls next with error when isProjectOwner throws", async () => {
      const req = makeReq({ user_id: 1 }, { p_id: "42" });
      const { res, status } = mockResponse();
      const next = mockNext();
      const dbError = new Error("Owner check failed");

      vi.mocked(isProjectOwner).mockRejectedValueOnce(dbError);

      await deleteProject(req, res, next);

      expect(next).toHaveBeenCalledWith(dbError);
      expect(removeProject).not.toHaveBeenCalled();
      expect(status).not.toHaveBeenCalled();
    });

    it("calls next with error when any removal query fails", async () => {
      const req = makeReq({ user_id: 1 }, { p_id: "42" });
      const { res, status } = mockResponse();
      const next = mockNext();
      const dbError = new Error("Failed to remove project tasks");

      vi.mocked(isProjectOwner).mockResolvedValueOnce(true);
      vi.mocked(removeProject).mockResolvedValueOnce();
      vi.mocked(removeAllProjectMembers).mockResolvedValueOnce();
      vi.mocked(removeAllProjectInboxs).mockResolvedValueOnce();
      vi.mocked(removeAllProjectTasks).mockRejectedValueOnce(dbError);
      vi.mocked(removeAllProjectChats).mockResolvedValueOnce();

      await deleteProject(req, res, next);

      expect(next).toHaveBeenCalledWith(dbError);
      expect(status).not.toHaveBeenCalled();
    });
  });
});
