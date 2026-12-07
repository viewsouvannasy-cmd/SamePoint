// query
import { isUserMember } from "../../../utils/query/checkValid.js";
import {
  readProjectMembers,
  removeInvite,
  removeMember,
  readSearchMembers,
  readMemberDetail,
  updateMemberPosition,
  removeAllMemberTasks,
} from "./member-query.js";
import { isProjectOwner } from "../../../utils/query/checkOwner.js";

// validation
import { projectDetailCommonSchema } from "../../../validation/project/project-valid.js";
import {
  changeMemberPositionSchema,
  memberDetailCommonSchema,
  searchProjectMembersSchema,
} from "../../../validation/project/member/member-valid.js";

// type
import type { Request, Response, NextFunction } from "express";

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

    await Promise.all([
      // remove member from the project
      removeMember(isMember.m_id),
      // remove invite that user get from the project
      removeInvite(p_id, user_id),
    ]);

    res.status(202).json({ ok: true, msg: "Leave project success", data: [] });
  } catch (error) {
    next(error);
  }
};

const getMemberDetail = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const params = req.params;
    const parse = memberDetailCommonSchema.safeParse({
      ...req.body,
      p_id: Number(params.p_id),
      m_id: Number(params.m_id),
    });

    if (!parse.success) {
      return res
        .status(400)
        .json({ ok: false, msg: parse.error.issues[0].message, data: [] });
    }

    const { user_id, p_id, m_id } = parse.data;

    const isMember = await isUserMember(p_id, user_id);
    if (!isMember) {
      return res
        .status(401)
        .json({ ok: false, msg: "Invalid member", data: [] });
    }

    const member = await readMemberDetail(m_id);

    res
      .status(200)
      .json({ ok: true, msg: "Get member detail success", data: member });
  } catch (error) {
    next(error);
  }
};

const changeMemberPosition = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const params = req.params;
    const parse = changeMemberPositionSchema.safeParse({
      ...req.body,
      p_id: Number(params.p_id),
      m_id: Number(params.m_id),
    });

    if (!parse.success) {
      const error = parse.error.issues[0];
      return res.status(400).json({
        ok: false,
        msg: { point: error.path[0], content: error.message },
        data: [],
      });
    }

    const { user_id, p_id, m_id, new_position } = parse.data;

    const isOwner = await isProjectOwner(user_id, p_id);
    if (!isOwner) {
      return res.status(401).json({
        ok: false,
        msg: "You are not be able to change member role",
        data: [],
      });
    }

    await updateMemberPosition(m_id, new_position);

    res
      .status(202)
      .json({ ok: true, msg: "Update position success", data: [] });
  } catch (error) {
    next(error);
  }
};

const deleteMember = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const params = req.params;
    const parse = memberDetailCommonSchema.safeParse({
      ...req.body,
      p_id: Number(params.p_id),
      m_id: Number(params.m_id),
    });

    if (!parse.success) {
      return res
        .status(400)
        .json({ ok: false, msg: parse.error.issues[0].message, data: [] });
    }

    const { user_id, p_id, m_id } = parse.data;

    // check user is ownr of the project
    const isOwner = await isProjectOwner(user_id, p_id);
    if (!isOwner) {
      return res.status(401).json({
        ok: false,
        msg: "You are not be able to delete user",
        data: [],
      });
    }

    const [[{ member_user_id }], _] = await Promise.all([
      removeMember(m_id),
      removeAllMemberTasks(m_id),
    ]);

    // protect neonError
    if (member_user_id === Infinity) {
      res
        .status(200)
        .json({ ok: true, msg: "Remove member success", data: [] });
    }

    await removeInvite(p_id, member_user_id);

    res.status(200).json({ ok: true, msg: "Remove member success", data: [] });
  } catch (error) {
    next(error);
  }
};

export {
  getProjectMembers,
  leaveProject,
  searchMembers,
  getMemberDetail,
  changeMemberPosition,
  deleteMember,
};
