import { describe, expect, it, vi, beforeEach } from "vitest";
import type { NextFunction, Request, Response } from "express";

vi.mock("../../../src/controllers/project/project-query.js", () => ({
  readProjectListMore: vi.fn(),
  readProjectMember: vi.fn(),
  readTotalTaskOfEachState: vi.fn(),
  readTaskData: vi.fn(),
}));

vi.mock("../../../src/utils/project/format.js", () => ({
  formatProjectData: vi.fn(),
}));

import {
  readProjectListMore,
  readProjectMember,
  readTotalTaskOfEachState,
  readTaskData,
} from "../../../src/controllers/project/project-query.js";
import { formatProjectData } from "../../../src/utils/project/format.js";
import { getProjectListMore } from "../../../src/controllers/project/project-controller.js";

const mockResponse = () => {
  const json = vi.fn();
  const status = vi.fn(() => ({ json }));
  return { res: { status } as unknown as Response, status, json };
};

const mockNext = () => vi.fn() as unknown as NextFunction;

const makeReq = (body: unknown): Request => ({ body } as unknown as Request);

describe("getProjectListMore", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Validation", () => {
    it("returns 400 when user_id is missing", async () => {
      const req = makeReq({ start: 6 });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await getProjectListMore(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: expect.any(String),
        data: [],
      });
      expect(readProjectListMore).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });

    it("returns 400 when start is missing", async () => {
      const req = makeReq({ user_id: 1 });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await getProjectListMore(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "start is requried",
        data: [],
      });
      expect(readProjectListMore).not.toHaveBeenCalled();
    });

    it("returns 400 when start is not a positive number", async () => {
      const req = makeReq({ user_id: 1, start: 0 });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await getProjectListMore(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "start so be positive number",
        data: [],
      });
      expect(readProjectListMore).not.toHaveBeenCalled();
    });
  });

  describe("Success", () => {
    it("loads the next page, formats it for the user, and returns it", async () => {
      const req = makeReq({ user_id: 1, start: 6 });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      const mockProjects = [
        { p_id: 201, project_name: "Project Gamma", describe: "Desc 3" },
      ];
      const mockMembers = [
        {
          p_id: 201,
          user_id: 1,
          avatar_seed: "seed-1",
          profile_url: null,
          is_pin: true,
        },
      ];
      const mockTotals = [{ p_id: 201, current_state: "new_task", count: 1 }];
      const mockTasks = [
        {
          p_id: 201,
          user_name: "Alice",
          position: "Dev",
          jobs: "Next page task",
          current_state: "new_task",
          create_at: new Date(),
        },
      ];
      const mockFormattedData = [
        {
          p_id: 201,
          project_name: "Project Gamma",
          describe: "Desc 3",
          is_pin: true,
          member_seeds: [{ avatar_seed: "seed-1", profile_url: null }],
          new_task: { count: 1, data: mockTasks },
          in_review: { count: 0, data: [] },
          approved: { count: 0, data: [] },
        },
      ];

      vi.mocked(readProjectListMore).mockResolvedValueOnce(mockProjects as never);
      vi.mocked(readProjectMember).mockResolvedValueOnce(mockMembers as never);
      vi.mocked(readTotalTaskOfEachState).mockResolvedValueOnce(mockTotals as never);
      vi.mocked(readTaskData).mockResolvedValueOnce(mockTasks as never);
      vi.mocked(formatProjectData).mockReturnValueOnce(mockFormattedData as never);

      await getProjectListMore(req, res, next);

      expect(readProjectListMore).toHaveBeenCalledWith(1, 6);
      expect(readProjectMember).toHaveBeenCalledWith([201]);
      expect(readTotalTaskOfEachState).toHaveBeenCalledWith([201]);
      expect(readTaskData).toHaveBeenCalledWith([201]);
      expect(formatProjectData).toHaveBeenCalledWith(
        1,
        mockProjects,
        mockMembers,
        mockTotals,
        mockTasks,
      );
      expect(status).toHaveBeenCalledWith(200);
      expect(json).toHaveBeenCalledWith({
        ok: true,
        msg: "Get project list more success",
        data: mockFormattedData,
      });
      expect(next).not.toHaveBeenCalled();
    });

    it("returns an empty page when there are no more projects", async () => {
      const req = makeReq({ user_id: 2, start: 11 });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      vi.mocked(readProjectListMore).mockResolvedValueOnce([]);
      vi.mocked(readProjectMember).mockResolvedValueOnce([]);
      vi.mocked(readTotalTaskOfEachState).mockResolvedValueOnce([]);
      vi.mocked(readTaskData).mockResolvedValueOnce([]);
      vi.mocked(formatProjectData).mockReturnValueOnce([]);

      await getProjectListMore(req, res, next);

      expect(readProjectListMore).toHaveBeenCalledWith(2, 11);
      expect(formatProjectData).toHaveBeenCalledWith(2, [], [], [], []);
      expect(status).toHaveBeenCalledWith(200);
      expect(json).toHaveBeenCalledWith({
        ok: true,
        msg: "Get project list more success",
        data: [],
      });
    });
  });

  describe("Error handling", () => {
    it("calls next with error when readProjectListMore throws", async () => {
      const req = makeReq({ user_id: 1, start: 6 });
      const { res, status } = mockResponse();
      const next = mockNext();
      const dbError = new Error("Failed to read more projects");

      vi.mocked(readProjectListMore).mockRejectedValueOnce(dbError);

      await getProjectListMore(req, res, next);

      expect(next).toHaveBeenCalledWith(dbError);
      expect(readProjectMember).not.toHaveBeenCalled();
      expect(formatProjectData).not.toHaveBeenCalled();
      expect(status).not.toHaveBeenCalled();
    });

    it("calls next with error when a parallel query fails", async () => {
      const req = makeReq({ user_id: 1, start: 6 });
      const { res, status } = mockResponse();
      const next = mockNext();
      const queryError = new Error("Failed to read project members");

      vi.mocked(readProjectListMore).mockResolvedValueOnce([{ p_id: 201 }] as never);
      vi.mocked(readProjectMember).mockRejectedValueOnce(queryError);
      vi.mocked(readTotalTaskOfEachState).mockResolvedValueOnce([]);
      vi.mocked(readTaskData).mockResolvedValueOnce([]);

      await getProjectListMore(req, res, next);

      expect(next).toHaveBeenCalledWith(queryError);
      expect(formatProjectData).not.toHaveBeenCalled();
      expect(status).not.toHaveBeenCalled();
    });
  });
});
