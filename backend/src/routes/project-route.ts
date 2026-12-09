import { Router } from "express";

// controllers
import {
  createProject,
  getProjectList,
  searchProject,
  switchArchiveProject,
  updateProject,
  sendInvitation,
  getProjectDetailData,
  searchUserToJoinPorject,
  deleteProject,
  getArchiveProject,
  searchArchiveProject,
} from "../controllers/project/project-controller.js";
import {
  changeMemberPosition,
  deleteMember,
  getMemberDetail,
  getProjectMembers,
  leaveProject,
  searchMembers,
} from "../controllers/project/members/member-controller.js";

const route = Router();

route.get("/", getProjectList);
route.get("/archive", getArchiveProject);

route.post("/", createProject);
route.post("/search", searchProject);
route.post("/archive/search", searchArchiveProject);

// project project detail
route.get("/:p_id/detail", getProjectDetailData);

route.post("/:p_id/search", searchUserToJoinPorject);
route.post("/:p_id/invitation", sendInvitation);

route.put("/:p_id", updateProject);
route.put("/:p_id/archive", switchArchiveProject);

route.delete("/:p_id", deleteProject);

// member
route.get("/:p_id/member", getProjectMembers);
route.get("/:p_id/member/:m_id", getMemberDetail);

route.post("/:p_id/member/search", searchMembers);

route.put("/:p_id/member/:m_id/position", changeMemberPosition);

route.delete("/:p_id/member", leaveProject);
route.delete("/:p_id/member/:m_id", deleteMember);

export default route;
