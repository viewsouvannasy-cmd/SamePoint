import { describe, expect, it, vi, beforeEach } from "vitest";
import type { NextFunction, Request, Response } from "express";

// --- Mocks ---

vi.mock("../../../src/controllers/project/project-query.js", () => ({
  readProjectDetail: vi.fn(),
}));

vi.mock("../../../src/utils/query/checkValid.js", () => ({
  isUserMember: vi.fn(),
}));

vi.mock("../../../src/utils/project/format.js", () => ({
  formatProjectDetail: vi.fn(),
}));

// --- Imports (after mocks) ---

import { readProjectDetail } from "../../../src/controllers/project/project-query.js";
import { isUserMember } from "../../../src/utils/query/checkValid.js";
import { formatProjectDetail } from "../../../src/utils/project/format.js";
import { getCurrentMemberAndProjectDetail } from "../../../src/controllers/project/project-controller.js";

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
): Request => ({ body, params }) as unknown as Request;

// --- Tests ---

describe("getCurrentMemberAndProjectDetail", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ── Validation ────────────────────────────────────────────────────────────

  describe("Validation", () => {
    it("returns 400 when user_id is missing", async () => {
      const req = makeReq({}, { p_id: "10" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await getCurrentMemberAndProjectDetail(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(isUserMember).not.toHaveBeenCalled();
      expect(readProjectDetail).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });

    it("returns 400 when user_id is not a positive integer", async () => {
      const req = makeReq({ user_id: -1 }, { p_id: "10" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await getCurrentMemberAndProjectDetail(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(isUserMember).not.toHaveBeenCalled();
    });

    it("returns 400 when p_id param is non-numeric", async () => {
      const req = makeReq({ user_id: 1 }, { p_id: "invalid" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await getCurrentMemberAndProjectDetail(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(isUserMember).not.toHaveBeenCalled();
    });

    it("returns 400 when p_id param is zero", async () => {
      const req = makeReq({ user_id: 1 }, { p_id: "0" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      await getCurrentMemberAndProjectDetail(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invalid id",
        data: [],
      });
      expect(isUserMember).not.toHaveBeenCalled();
    });
  });

  // ── Authorization ─────────────────────────────────────────────────────────

  describe("Authorization", () => {
    it("returns 401 when user is not a member of the project", async () => {
      const req = makeReq({ user_id: 5 }, { p_id: "12" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      vi.mocked(isUserMember).mockResolvedValueOnce(undefined);

      await getCurrentMemberAndProjectDetail(req, res, next);

      expect(isUserMember).toHaveBeenCalledWith(12, 5);
      expect(status).toHaveBeenCalledWith(401);
      expect(json).toHaveBeenCalledWith({
        ok: false,
        msg: "Invliad members",
        data: [],
      });
      expect(readProjectDetail).not.toHaveBeenCalled();
      expect(formatProjectDetail).not.toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });
  });

  // ── Success Cases ─────────────────────────────────────────────────────────

  describe("Success", () => {
    it("reads, formats, and returns project detail wrapped in an array", async () => {
      const req = makeReq({ user_id: 3 }, { p_id: "25" });
      const { res, status, json } = mockResponse();
      const next = mockNext();

      const mockDetailRows = [
        {
          p_id: 25,
          m_id: 10,
          project_name: "SamePoint",
          describe: "Team collaboration",
          user_id: 3,
          user_name: "Alice",
          profile_url: null,
          avatar_seed: "seed-a",
          position: "Owner",
          is_owner: true,
          is_archive_project: false,
          is_pin: false,
          left_at: null,
        },
        {
          p_id: 25,
          m_id: 11,
          project_name: "SamePoint",
          describe: "Team collaboration",
          user_id: 4,
          user_name: "Bob",
          profile_url: null,
          avatar_seed: "seed-b",
          position: "Backend",
          is_owner: false,
          is_archive_project: false,
          is_pin: false,
          left_at: null,
        },
      ];

      const mockFormattedDetail = {
        member: {
          m_id: 10,
          user_name: "Alice",
          avatar_seed: "seed-a",
          profile_url: null,
          is_owner: true,
          is_archive_project: false,
          is_pin: false,
          position: "Owner",
        },
        project: {
          p_id: 25,
          project_name: "SamePoint",
          describe: "Team collaboration",
          member_seeds: [
            { avatar_seed: "seed-a", profile_url: null },
            { avatar_seed: "seed-b", profile_url: null },
          ],
        },
      };

      vi.mocked(isUserMember).mockResolvedValueOnce({ m_id: 10 });
      vi.mocked(readProjectDetail).mockResolvedValueOnce(
        mockDetailRows as never,
      );
      vi.mocked(formatProjectDetail).mockReturnValueOnce(
        mockFormattedDetail as never,
      );

      await getCurrentMemberAndProjectDetail(req, res, next);

      expect(isUserMember).toHaveBeenCalledWith(25, 3);
      expect(readProjectDetail).toHaveBeenCalledWith(25);
      expect(formatProjectDetail).toHaveBeenCalledWith(3, mockDetailRows);
      expect(status).toHaveBeenCalledWith(200);
      expect(json).toHaveBeenCalledWith({
        ok: true,
        msg: "Get project detail success",
        data: [mockFormattedDetail],
      });
      expect(next).not.toHaveBeenCalled();
    });
  });

  // ── Error Handling ────────────────────────────────────────────────────────

  describe("Error handling", () => {
    it("calls next with error when isUserMember throws", async () => {
      const req = makeReq({ user_id: 3 }, { p_id: "25" });
      const { res, status } = mockResponse();
      const next = mockNext();
      const dbError = new Error("Membership check failed");

      vi.mocked(isUserMember).mockRejectedValueOnce(dbError);

      await getCurrentMemberAndProjectDetail(req, res, next);

      expect(next).toHaveBeenCalledWith(dbError);
      expect(readProjectDetail).not.toHaveBeenCalled();
      expect(formatProjectDetail).not.toHaveBeenCalled();
      expect(status).not.toHaveBeenCalled();
    });

    it("calls next with error when readProjectDetail throws", async () => {
      const req = makeReq({ user_id: 3 }, { p_id: "25" });
      const { res, status } = mockResponse();
      const next = mockNext();
      const dbError = new Error("Failed to read project detail");

      vi.mocked(isUserMember).mockResolvedValueOnce({ m_id: 10 });
      vi.mocked(readProjectDetail).mockRejectedValueOnce(dbError);

      await getCurrentMemberAndProjectDetail(req, res, next);

      expect(next).toHaveBeenCalledWith(dbError);
      expect(formatProjectDetail).not.toHaveBeenCalled();
      expect(status).not.toHaveBeenCalled();
    });

    it("calls next with error when formatProjectDetail throws", async () => {
      const req = makeReq({ user_id: 3 }, { p_id: "25" });
      const { res, status } = mockResponse();
      const next = mockNext();
      const formatError = new Error("Format detail error");

      vi.mocked(isUserMember).mockResolvedValueOnce({ m_id: 10 });
      vi.mocked(readProjectDetail).mockResolvedValueOnce([]);
      vi.mocked(formatProjectDetail).mockImplementationOnce(() => {
        throw formatError;
      });

      await getCurrentMemberAndProjectDetail(req, res, next);

      expect(next).toHaveBeenCalledWith(formatError);
      expect(status).not.toHaveBeenCalled();
    });
  });
});
