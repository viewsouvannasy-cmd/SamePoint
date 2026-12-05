// query
import { isUserMember } from "../../../utils/query/checkValid.js";

// validation
import { projectDetailCommonSchema } from "../../../validation/project/project-valid.js";

// type
import type { Request, Response, NextFunction } from "express";
import { removeInvite, removeMember } from "./member-query.js";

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

export { leaveProject };
