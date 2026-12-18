import { describe, expect, it, vi, beforeEach } from "vitest";
import type { NextFunction, Request, Response } from "express";

vi.mock("../../../src/controllers/project/project-query.js", () => ({
  updateMemberPinProjectStatus: vi.fn(),
}));

vi.mock("../../../src/utils/query/checkValid.js", () => ({
  isUserMember: vi.fn(),
}));

import { updateMemberPinProjectStatus } from "../../../src/controllers/project/project-query.js";
import { isUserMember } from "../../../src/utils/query/checkValid.js";
import { switchPinProject } from "../../../src/controllers/project/project-controller.js";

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

describe("switchPinProject", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Validation", () => {
    it("returns 400 when user_id is missing", async () => {
      const req = makeReq({ current_pin_status: false });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await switchPinProject(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: expect.any(String),
        data: [],
      });
      expect(isUserMember).not.toHaveBeenCalled();
      expect(updateMemberPinProjectStatus).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });

    it("returns 400 when current_pin_status is missing", async () => {
      const req = makeReq({ user_id: 1 });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await switchPinProject(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Please provide current pin status",
        data: [],
      });
      expect(isUserMember).not.toHaveBeenCalled();
    });

    it("returns 400 when current_pin_status is not a boolean", async () => {
      const req = makeReq({ user_id: 1, current_pin_status: "true" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await switchPinProject(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Please provide current pin status",
        data: [],
      });
      expect(isUserMember).not.toHaveBeenCalled();
    });
  });

  describe("Authorization", () => {
    it("returns 401 when the user is not a member of the project", async () => {
      const req = makeReq(
        { user_id: 2, current_pin_status: false },
        { p_id: "15" },
      );
      const { res, status, json } = mockResponse();
      const next = mockNext();

      vi.mocked(isUserMember).mockResolvedValueOnce(undefined);

      await switchPinProject(req, res, next);

      expect(isUserMember).toHaveBeenCalledWith(15, 2);
      expect(status).toHaveBeenCalledWith(401);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invliad members",
        data: [],
      });
      expect(updateMemberPinProjectStatus).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe("Success", () => {
    it("passes the current pin status so the query can flip it off", async () => {
      const req = makeReq(
        { user_id: 3, current_pin_status: true },
        { p_id: "20" },
      );
      const { res, status, json } = mockResponse();
      const next = mockNext();

      vi.mocked(isUserMember).mockResolvedValueOnce({ m_id: 101 });
      vi.mocked(updateMemberPinProjectStatus).mockResolvedValueOnce();

      await switchPinProject(req, res, next);

      expect(isUserMember).toHaveBeenCalledWith(20, 3);
      expect(updateMemberPinProjectStatus).toHaveBeenCalledWith(101, true);
      expect(status).toHaveBeenCalledWith(202);
      expect(json).toHaveBeenCalledWith({
        ok: true,
        msg: "Update pin status success",
        data: [],
      });
      expect(next).not.toHaveBeenCalled();
    });

    it("passes the current pin status so the query can flip it on", async () => {
      const req = makeReq(
        { user_id: 4, current_pin_status: false },
        { p_id: "35" },
      );
      const { res, status, json } = mockResponse();
      const next = mockNext();

      vi.mocked(isUserMember).mockResolvedValueOnce({ m_id: 202 });
      vi.mocked(updateMemberPinProjectStatus).mockResolvedValueOnce();

      await switchPinProject(req, res, next);

      expect(updateMemberPinProjectStatus).toHaveBeenCalledWith(202, false);
      expect(status).toHaveBeenCalledWith(202);
      expect(json).toHaveBeenCalledWith({
        ok: true,
        msg: "Update pin status success",
        data: [],
      });
    });
  });

  describe("Error handling", () => {
    it("calls next with error when isUserMember throws", async () => {
      const req = makeReq(
        { user_id: 1, current_pin_status: false },
        { p_id: "10" },
      );
      const { res, status } = mockResponse();
      const next = mockNext();
      const dbError = new Error("Database error while checking membership");

      vi.mocked(isUserMember).mockRejectedValueOnce(dbError);

      await switchPinProject(req, res, next);

      expect(next).toHaveBeenCalledWith(dbError);
      expect(updateMemberPinProjectStatus).not.toHaveBeenCalled();
      expect(status).not.toHaveBeenCalled();
    });

    it("calls next with error when updateMemberPinProjectStatus throws", async () => {
      const req = makeReq(
        { user_id: 1, current_pin_status: true },
        { p_id: "10" },
      );
      const { res, status } = mockResponse();
      const next = mockNext();
      const dbError = new Error("Database error while updating pin status");

      vi.mocked(isUserMember).mockResolvedValueOnce({ m_id: 50 });
      vi.mocked(updateMemberPinProjectStatus).mockRejectedValueOnce(dbError);

      await switchPinProject(req, res, next);

      expect(next).toHaveBeenCalledWith(dbError);
      expect(status).not.toHaveBeenCalled();
    });
  });
});
