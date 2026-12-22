// query
import {
  readProjectMember,
  readProjectList,
  readTaskData,
  readTotalTaskOfEachState,
  searchProjectList,
  writeNewInvite,
  writeNewProject,
  writeUpdateArchiveProject,
  writeUpdateProject,
  readProjectDetail,
  readUserToJoinProject,
  isUserAlreadyGotInvite,
  removeProject,
  removeAllProjectMembers,
  removeAllProjectInboxs,
  removeAllProjectTasks,
  readArchiveProject,
  readSearchArchiveProject,
  getProjectName,
  readProjectInvitation,
  deleteProjectInvites,
  readProjectListMore,
  updateMemberPinProjectStatus,
  removeAllProjectChats,
  readProjectChats,
} from "./project-query.js";
import { writeNewMember, writeNewMessage } from "../../utils/query/insert.js";

// utils
import {
  formatProjectData,
  formatProjectDetail,
} from "../../utils/project/format.js";
import { isProjectOwner } from "../../utils/query/checkOwner.js";
import { isUserMember } from "../../utils/query/checkValid.js";
import { findUserById } from "../../utils/query/findUser.js";
import { pushExpoNotification } from "../../utils/push-notifications.js";

// validation
import {
  archiveProjectSchema,
  cancelInvitationSchema,
  createProjectSchema,
  getProjectListMoreSchema,
  projectDetailCommonSchema,
  searchProjectSchema,
  searchUserToJoinPorjectSchema,
  sendInvitationSchema,
  switchPinProjectSchema,
} from "../../validation/project/project-valid.js";
import { getUserInfoSchema } from "../../validation/user-valid.js";

// type
import type { Request, Response, NextFunction } from "express";
import { getUserName } from "../../utils/query/read.js";

// create project
const createProject = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parse = createProjectSchema.safeParse(req.body);
    if (!parse.success) {
      const error = parse.error.issues[0];
      return res.status(400).json({
        ok: false,
        msg: { point: error.path[0], content: error.message },
        data: [],
      });
    }

    const { user_id, project_name, describe } = parse.data;

    // create project
    const [newProject] = await writeNewProject(project_name, describe);

    const [[firstMember], [userName]] = await Promise.all([
      // write user create project be the first member
      writeNewMember(newProject.p_id, user_id, "admin", true),
      getUserName(user_id),
    ]);

    // write the system messsage that was user just create the project
    await writeNewMessage(
      newProject.p_id,
      firstMember.m_id,
      `${userName.user_name} was create the ${project_name} project`,
      "system",
    );

    res.status(201).json({ ok: true, msg: "Create project success", data: [] });
  } catch (error) {
    next(error);
  }
};

// get project list data
const getProjectList = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parse = getUserInfoSchema.safeParse(req.body);

    if (!parse.success) {
      return res
        .status(400)
        .json({ ok: false, msg: parse.error.issues[0].message, data: [] });
    }

    const { user_id } = parse.data;

    // get project data
    const projectData = await readProjectList(user_id);

    // map project id
    const projectIdList = projectData.map((item) => item.p_id);

    const [memberData, totalEachState, taskData] = await Promise.all([
      // get project member
      readProjectMember(projectIdList),
      // get total of each state
      readTotalTaskOfEachState(projectIdList),
      // get task data
      readTaskData(projectIdList),
    ]);

    // format the data
    const dataWithFormat = formatProjectData(
      user_id,
      projectData,
      memberData,
      totalEachState,
      taskData,
    );

    res
      .status(200)
      .json({ ok: true, msg: "Get project list", data: dataWithFormat });
  } catch (error) {
    next(error);
  }
};

const getProjectListMore = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parse = getProjectListMoreSchema.safeParse(req.body);

    if (!parse.success) {
      return res
        .status(400)
        .json({ ok: false, msg: parse.error.issues[0].message, data: [] });
    }

    const { user_id, start } = parse.data;

    // get project list
    const projectData = await readProjectListMore(user_id, start);

    // map project id
    const projectIdList = projectData.map((item) => item.p_id);

    const [memberData, totalEachState, taskData] = await Promise.all([
      // get project member
      readProjectMember(projectIdList),
      // get total of each state
      readTotalTaskOfEachState(projectIdList),
      // get task data
      readTaskData(projectIdList),
    ]);

    // format the data
    const dataWithFormat = formatProjectData(
      user_id,

      projectData,
      memberData,
      totalEachState,
      taskData,
    );

    res.status(200).json({
      ok: true,
      msg: "Get project list more success",
      data: dataWithFormat,
    });
  } catch (error) {
    next(error);
  }
};

// delete project
const deleteProject = async (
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

    const isOwner = await isProjectOwner(user_id, p_id);
    if (!isOwner) {
      return res.status(401).json({
        ok: false,
        msg: "You are not be able to delete this project",
        data: [],
      });
    }

    await Promise.all([
      removeProject(p_id),
      removeAllProjectMembers(p_id),
      removeAllProjectInboxs(p_id),
      removeAllProjectTasks(p_id),
      removeAllProjectChats(p_id),
    ]);

    res.status(200).json({ ok: true, msg: "Delete project success", data: [] });
  } catch (error) {
    next(error);
  }
};

const getArchiveProject = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parse = getUserInfoSchema.safeParse(req.body);

    if (!parse.success) {
      return res
        .status(400)
        .json({ ok: false, msg: parse.error.issues[0].message, data: [] });
    }

    const { user_id } = parse.data;

    const results = await readArchiveProject(user_id);

    res
      .status(200)
      .json({ ok: true, msg: "Get archive project success", data: results });
  } catch (error) {
    next(error);
  }
};

const searchArchiveProject = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parse = searchProjectSchema.safeParse(req.body);

    if (!parse.success) {
      return res
        .status(400)
        .json({ ok: false, msg: parse.error.issues[0].message, data: [] });
    }

    const { user_id, search } = parse.data;

    if (search === "") {
      return res
        .status(200)
        .json({ ok: true, msg: "Search archive project success", data: [] });
    }

    const results = await readSearchArchiveProject(user_id, search);

    res
      .status(200)
      .json({ ok: true, msg: "Search archive project success", data: results });
  } catch (error) {
    next(error);
  }
};

// turn between archive and not archive
// client will send them current archive state
// this function will switch it
const switchArchiveProject = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parse = archiveProjectSchema.safeParse({
      ...req.body,
      p_id: Number(req.params.p_id),
    });

    if (!parse.success) {
      return res
        .status(400)
        .json({ ok: false, msg: parse.error.issues[0].message, data: [] });
    }

    const { user_id, p_id, archive } = parse.data;

    const isMember = await isUserMember(p_id, user_id);
    if (!isMember) {
      return res.status(401).json({
        ok: false,
        msg: "You are not a member",
        data: [],
      });
    }

    await writeUpdateArchiveProject(isMember.m_id, archive);

    res.status(202).json({ ok: true, msg: "Switch archive success", data: [] });
  } catch (error) {
    next(error);
  }
};

// seach  projects
const searchProject = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parse = searchProjectSchema.safeParse(req.body);
    if (!parse.success) {
      return res
        .status(400)
        .json({ ok: false, msg: parse.error.issues[0].message, data: [] });
    }

    const { user_id, search } = parse.data;

    if (search === "") {
      return res
        .status(200)
        .json({ ok: true, msg: "Search success", data: [] });
    }

    // get project data
    const resultSearch = await searchProjectList(user_id, search);

    // map project id
    const projectIdList = resultSearch.map((item) => item.p_id);

    const [memberData, totalEachState, taskData] = await Promise.all([
      // get project member
      readProjectMember(projectIdList),
      // get total of each state
      readTotalTaskOfEachState(projectIdList),
      // get task data
      readTaskData(projectIdList),
    ]);

    // format the data
    const dataWithFormat = formatProjectData(
      user_id,
      resultSearch,
      memberData,
      totalEachState,
      taskData,
    );

    res
      .status(200)
      .json({ ok: true, msg: "Search success", data: dataWithFormat });
  } catch (error) {
    next(error);
  }
};

// ============ project detail ============= //

const getCurrentMemberAndProjectDetail = async (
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

    // check is user is member of the project
    const isMember = await isUserMember(p_id, user_id);
    if (!isMember) {
      return res
        .status(401)
        .json({ ok: false, msg: "Invliad members", data: [] });
    }

    const results = await readProjectDetail(p_id);
    const formatData = formatProjectDetail(user_id, results);

    res.status(200).json({
      ok: true,
      msg: "Get project detail success",
      data: [formatData],
    });
  } catch (error) {
    next(error);
  }
};

// update project name and describe
const updateProject = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parse = createProjectSchema.safeParse(req.body);
    if (!parse.success) {
      const error = parse.error.issues[0];
      return res.status(400).json({
        ok: false,
        msg: { point: error.path[0], content: error.message },
        data: [],
      });
    }

    const { p_id } = req.params;
    const projectId = Number(p_id);
    const { user_id, project_name, describe } = parse.data;

    // check user is be able to make change
    const isOwner = await isProjectOwner(user_id, projectId);
    if (!isOwner) {
      return res.status(401).json({
        ok: false,
        msg: "You are not be able to edit this project",
        data: [],
      });
    }

    // update the project to the database
    await writeUpdateProject(projectId, project_name, describe);

    res.status(202).json({ ok: true, msg: "Update project success", data: [] });
  } catch (error) {
    next(error);
  }
};

// this is use search for a user that not
// already in the project to in the project
const searchUserToJoinPorject = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parse = searchUserToJoinPorjectSchema.safeParse({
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
        .json({ ok: true, msg: "Search success", data: [] });
    }

    // check user is avaliable to search
    const isOwner = await isProjectOwner(user_id, p_id);
    if (!isOwner) {
      return res.status(401).json({
        ok: false,
        msg: "You are not be able to edit this project",
        data: [],
      });
    }

    const results = await readUserToJoinProject(p_id, search);

    res.status(200).json({ ok: true, msg: "Search success", data: results });
  } catch (error) {
    next(error);
  }
};

// get project invitations list
const getProjectInvites = async (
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

    // check is user is member of the project
    const isMember = await isUserMember(p_id, user_id);
    if (!isMember) {
      return res
        .status(401)
        .json({ ok: false, msg: "Invliad members", data: [] });
    }

    const results = await readProjectInvitation(p_id);

    res
      .status(200)
      .json({ ok: true, msg: "Get project invites success", data: results });
  } catch (error) {
    next(error);
  }
};

// send project invitation
const sendInvitation = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parse = sendInvitationSchema.safeParse({
      ...req.body,
      p_id: Number(req.params.p_id),
    });

    if (!parse.success) {
      return res
        .status(400)
        .json({ ok: false, msg: parse.error.issues[0].message, data: [] });
    }

    const { user_id, p_id, position, to_user_id } = parse.data;

    // check user is valid to send invite
    const [isOwner] = await isProjectOwner(user_id, p_id);
    if (!isOwner || !isOwner.is_owner) {
      return res.status(401).json({
        ok: false,
        msg: "You are not be able to edit this project",
        data: [],
      });
    }

    // check is to_user_id is exist in the database
    const [isUserExist] = await findUserById(to_user_id);
    if (!isUserExist || user_id === to_user_id) {
      return res.status(401).json({
        ok: false,
        msg: "Invalid user id",
        data: [],
      });
    }

    // check is already send invite to a user
    const isAlreaySend = await isUserAlreadyGotInvite(p_id, to_user_id);
    if (isAlreaySend.length > 0) {
      return res
        .status(400)
        .json({ ok: false, msg: "ALREADY_GOT_INVITATION", data: [] });
    }

    // get project name from the database
    const [projectName] = await getProjectName(p_id);

    // write invite to database
    await writeNewInvite(p_id, user_id, position, to_user_id);

    // push notification when user have push token
    if (isUserExist.expo_push_token) {
      await pushExpoNotification({
        to: isUserExist.expo_push_token,
        title: `${isOwner.user_name} invited you to join`,
        body: `${projectName.project_name} • Role: ${position}`,
        data: { screen: "inbox" },
      });
    }

    res
      .status(200)
      .json({ ok: false, msg: "Send invitation success", data: [] });
  } catch (error) {
    next(error);
  }
};

const cancelInvitation = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const params = req.params;
    const parse = cancelInvitationSchema.safeParse({
      ...req.body,
      p_id: Number(params.p_id),
      inbox_id: Number(params.inbox_id),
    });

    if (!parse.success) {
      return res
        .status(400)
        .json({ ok: false, msg: parse.error.issues[0].message, data: [] });
    }

    const { user_id, p_id, inbox_id } = parse.data;

    // check user is valid to cancel invite
    const [isOwner] = await isProjectOwner(user_id, p_id);
    if (!isOwner || !isOwner.is_owner) {
      return res.status(401).json({
        ok: false,
        msg: "You are not be able to edit this project",
        data: [],
      });
    }

    await deleteProjectInvites(p_id, inbox_id);

    res.status(202).json({ ok: true, msg: "Cancel invite success", data: [] });
  } catch (error) {
    next(error);
  }
};

// current the current pin state then switch it in the function
const switchPinProject = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parse = switchPinProjectSchema.safeParse({
      ...req.body,
      p_id: Number(req.params.p_id),
    });

    if (!parse.success) {
      return res
        .status(400)
        .json({ ok: false, msg: parse.error.issues[0].message, data: [] });
    }

    const { user_id, p_id, current_pin_status } = parse.data;

    // check is user is member of the project
    const isMember = await isUserMember(p_id, user_id);
    if (!isMember) {
      return res
        .status(401)
        .json({ ok: false, msg: "Invliad members", data: [] });
    }

    // update member pin status
    await updateMemberPinProjectStatus(isMember.m_id, current_pin_status);

    res
      .status(202)
      .json({ ok: true, msg: "Update pin status success", data: [] });
  } catch (error) {
    next(error);
  }
};

const getProjectChats = async (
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

    // check is user is member of the project
    const isMember = await isUserMember(p_id, user_id);
    if (!isMember) {
      return res
        .status(401)
        .json({ ok: false, msg: "Invliad members", data: [] });
    }

    // get project chats
    const results = await readProjectChats(p_id);

    res
      .status(200)
      .json({ ok: true, msg: "Get project chats success", data: results });
  } catch (error) {
    next(error);
  }
};

export {
  createProject,
  deleteProject,
  getProjectList,
  getProjectListMore,
  updateProject,
  getArchiveProject,
  searchArchiveProject,
  switchArchiveProject,
  searchProject,
  sendInvitation,
  getCurrentMemberAndProjectDetail,
  getProjectInvites,
  searchUserToJoinPorject,
  cancelInvitation,
  switchPinProject,
  getProjectChats,
};
