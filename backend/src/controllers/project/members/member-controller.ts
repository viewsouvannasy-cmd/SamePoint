// query
import { isUserMember } from "../../../utils/query/checkValid.js";

// validation
import { projectDetailCommonSchema } from "../../../validation/project/project-valid.js";
import { searchProjectMembersSchema } from "../../../validation/project/member/member-valid.js";

// type
import type { Request, Response, NextFunction } from "express";
import {
  readProjectMembers,
  removeInvite,
  removeMember,
  readSearchMembers,
} from "./member-query.js";

const getProjectMembers = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parse = projectDetailCommonSchema.safeParse({
      ...req.body,
      p_id: Number(req.params.p_id),
    });

    if (!parse.success) {
      return res
        .status(400)
        .json({ ok: false, msg: parse.error.issues[0].message, data: [] });
    }

    const { user_id, p_id } = parse.data;

    const isMember = await isUserMember(p_id, user_id);
    if (!isMember) {
      return res
        .status(401)
        .json({ ok: false, msg: "Invalid member", data: [] });
    }

    // get project members
    const results = await readProjectMembers(p_id);

    res
      .status(200)
      .json({ ok: true, msg: "Get project members success", data: results });
  } catch (error) {
    next(error);
  }
};

const searchMembers = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parse = searchProjectMembersSchema.safeParse({
      ...req.body,
      p_id: Number(req.params.p_id),
    });

    if (!parse.success) {
      return res
        .status(400)
        .json({ ok: false, msg: parse.error.issues[0].message, data: [] });
    }

    const { user_id, p_id, search } = parse.data;

    if (search === "") {
      return res
        .status(200)
        .json({ ok: true, msg: "Search members success", data: [] });
    }

    const isMember = await isUserMember(p_id, user_id);
    if (!isMember) {
      return res
        .status(401)
        .json({ ok: false, msg: "Invalid member", data: [] });
    }

    const results = await readSearchMembers(p_id, search);

    res
      .status(200)
      .json({ ok: true, msg: "Search members success", data: results });
  } catch (error) {
    next(error);
  }
};

const leaveProject = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parse = projectDetailCommonSchema.safeParse({
      ...req.body,
      p_id: Number(req.params.p_id),
    });

    if (!parse.success) {
      return res
        .status(400)
        .json({ ok: false, msg: parse.error.issues[0].message, data: [] });
    }

    const { user_id, p_id } = parse.data;

    const isMember = await isUserMember(p_id, user_id);
    if (!isMember) {
      return res
        .status(401)
        .json({ ok: false, msg: "Invalid member", data: [] });
    }

    // remove member from the project
    await removeMember(isMember.m_id);

    // remove invite that user get from the project
    await removeInvite(p_id, user_id);

    res.status(202).json({ ok: true, msg: "Leave project success", data: [] });
  } catch (error) {
    next(error);
  }
};

export { getProjectMembers, leaveProject, searchMembers };
