// query
import {
  checkUserHaveBeenMember,
  getInviteData,
  getUserData,
  isUserGotInvite,
  readUserProfile,
  updateInviteStatus,
  updateUserName,
  updateUserProfileUrl,
} from "./user-query.js";
import { writeNewMember, writeNewMessage } from "../../utils/query/insert.js";

// validation
import {
  getUserInfoSchema,
  changeUserNameSchema,
  acceptInviteSchema,
  InviteSchema,
  changeProfileSchema,
} from "../../validation/user-valid.js";

// config
import {
  destoryProfile,
  uploadFileToCloudinary,
} from "../../configs/cloudinary.js";

// types
import type { Request, Response, NextFunction } from "express";
import { memberReturnToProject } from "../project/members/member-query.js";

const getUserProfile = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parse = getUserInfoSchema.safeParse(req.body);
    if (!parse.success) {
      return res
        .status(401)
        .json({ ok: false, msg: parse.error.issues[0].message, data: [] });
    }

    const { user_id } = parse.data;

    const userProfile = await readUserProfile(user_id);

    if (userProfile.length === 0) {
      return res
        .status(401)
        .json({ ok: false, msg: "User Is Not Found", data: [] });
    }

    res.status(200).json({ ok: true, msg: "Success", data: userProfile });
  } catch (error) {
    next(error);
  }
};

const getUserInfo = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parse = getUserInfoSchema.safeParse(req.body);

    if (!parse.success) {
      return res
        .status(401)
        .json({ ok: false, msg: parse.error.issues[0].message, data: [] });
    }

    const { user_id } = parse.data;

    const userData = await getUserData(user_id);

    if (userData.length === 0) {
      return res
        .status(401)
        .json({ ok: false, msg: "User Is Not Found", data: [] });
    }

    res.status(200).json({ ok: true, msg: "Success", data: userData });
  } catch (error) {
    next(error);
  }
};

const changeUserName = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parse = changeUserNameSchema.safeParse(req.body);

    if (!parse.success) {
      const error = parse.error.issues[0];
      return res.status(400).json({
        ok: false,
        msg: {
          point: error.path[0],
          content: error.message,
        },
        data: [],
      });
    }

    const { user_id, new_name } = parse.data;

    const [updateName] = await updateUserName(user_id, new_name);
    if (!updateName) {
      return res
        .status(401)
        .json({ ok: false, msg: "User is not found", data: [] });
    }

    res
      .status(202)
      .json({ ok: true, msg: "Update user name success", data: [] });
  } catch (error) {
    next(error);
  }
};

const getInvitation = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parse = getUserInfoSchema.safeParse(req.body);

    if (!parse.success) {
      return res
        .status(401)
        .json({ ok: false, msg: parse.error.issues[0].message, data: [] });
    }

    const { user_id } = parse.data;

    const results = await getInviteData(user_id);

    res
      .status(200)
      .json({ ok: true, msg: "Get invite data success", data: results });
  } catch (error) {
    next(error);
  }
};

const acceptInvite = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parse = acceptInviteSchema.safeParse({
      ...req.body,
      inbox_id: Number(req.params.inbox_id),
    });

    if (!parse.success) {
      return res
        .status(400)
        .json({ ok: false, msg: parse.error.issues[0].message, data: [] });
    }

    const { user_id, inbox_id, position } = parse.data;

    // check user is got the invite
    const [isGotInvite] = await isUserGotInvite(inbox_id, user_id);
    if (!isGotInvite) {
      return res
        .status(401)
        .json({ ok: false, msg: "Invalid invitation", data: [] });
    }

    // check user have been member before
    const isHaveBeenMember = await checkUserHaveBeenMember(
      isGotInvite.p_id,
      user_id,
    );
    if (isHaveBeenMember) {
      await memberReturnToProject(isHaveBeenMember.m_id);
      await writeNewMessage(
        isGotInvite.p_id,
        isHaveBeenMember.m_id,
        `returned to the project as ${position}`,
        "system",
      );
    } else {
      // update invite status be accepted
      // and add user to be member in the project
      const [_, [newMember]] = await Promise.all([
        updateInviteStatus(inbox_id, "accepted"),
        writeNewMember(isGotInvite.p_id, user_id, position, false),
      ]);

      await writeNewMessage(
        isGotInvite.p_id,
        newMember.m_id,
        `joined project as ${position}`,
        "system",
      );
    }

    res.status(201).json({ ok: true, msg: "accept invited success", data: [] });
  } catch (error) {
    next(error);
  }
};

const declineInvite = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parse = InviteSchema.safeParse({
      ...req.body,

      inbox_id: Number(req.params.inbox_id),
    });

    if (!parse.success) {
      return res
        .status(400)
        .json({ ok: false, msg: parse.error.issues[0].message, data: [] });
    }
    const { user_id, inbox_id } = parse.data;

    // check user is got the invite
    const [isGotInvite] = await isUserGotInvite(inbox_id, user_id);
    if (!isGotInvite) {
      return res
        .status(401)
        .json({ ok: false, msg: "Invalid invitation", data: [] });
    }

    await updateInviteStatus(inbox_id, "declined");

    res
      .status(201)
      .json({ ok: true, msg: "declined invited success", data: [] });
  } catch (error) {
    next(error);
  }
};

const changeProfile = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parse = changeProfileSchema.safeParse({
      user_id: req.body.user_id,
      new_profile: req.file,
    });

    if (!parse.success) {
      return res
        .status(400)
        .json({ ok: false, msg: parse.error.issues[0].message, data: [] });
    }

    const { user_id, new_profile } = parse.data;

    // upload file to cloudinary
    const result = await uploadFileToCloudinary(new_profile.buffer, user_id);

    // update url profile to database
    await updateUserProfileUrl(user_id, result.secure_url);

    res
      .status(202)
      .json({ ok: true, msg: "Change profile success", data: user_id });
  } catch (error) {
    next(error);
  }
};

const removeProfile = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parse = getUserInfoSchema.safeParse(req.body);
    if (!parse.success) {
      return res
        .status(401)
        .json({ ok: false, msg: parse.error.issues[0].message, data: [] });
    }

    const { user_id } = parse.data;

    // delete profile in cloudinary
    await destoryProfile(user_id);

    // update profile url to null in the database
    await updateUserProfileUrl(user_id, null);

    res.status(202).json({ ok: true, msg: "Remove profile success", data: [] });
  } catch (error) {
    next(error);
  }
};

export {
  getUserInfo,
  getUserProfile,
  changeUserName,
  acceptInvite,
  declineInvite,
  getInvitation,
  changeProfile,
  removeProfile,
};
