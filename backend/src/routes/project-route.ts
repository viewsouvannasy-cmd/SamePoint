import { Router } from "express";

// controllers
import {
  createProject,
  getProjectList,
  searchProject,
  switchArchiveProject,
  updateProject,
  sendInvitation,
  getCurrentMemberAndProjectDetail,
  searchUserToJoinPorject,
  deleteProject,
  getArchiveProject,
  searchArchiveProject,
  getProjectInvites,
  cancelInvitation,
  getProjectListMore,
  switchPinProject,
  getProjectChats,
} from "../controllers/project/project-controller.js";
import {
  changeMemberPosition,
  deleteMember,
  getMemberDetail,
  getProjectMembers,
  leaveProject,
  searchMembers,
  sendMessage,
} from "../controllers/project/members/member-controller.js";

const route = Router();

route.get("/", getProjectList);
route.get("/archive", getArchiveProject);

route.post("/", createProject);
route.post("/more", getProjectListMore);
route.post("/search", searchProject);
route.post("/archive/search", searchArchiveProject);

// project project detail
route.get("/:p_id/detail", getCurrentMemberAndProjectDetail);
route.get("/:p_id/chats", getProjectChats);
route.get("/:p_id/invitations", getProjectInvites);

route.post("/:p_id/search", searchUserToJoinPorject);
route.post("/:p_id/invitation", sendInvitation);

route.put("/:p_id", updateProject);
route.put("/:p_id/archive", switchArchiveProject);
route.put("/:p_id/pin", switchPinProject);

route.delete("/:p_id", deleteProject);
route.delete("/:p_id/invitation/:inbox_id", cancelInvitation);

// member
route.get("/:p_id/member", getProjectMembers);
route.get("/:p_id/member/:m_id", getMemberDetail);

route.post("/:p_id/member/search", searchMembers);
route.post("/:p_id/member/:m_id/chat", sendMessage);

route.put("/:p_id/member/:m_id/position", changeMemberPosition);

route.delete("/:p_id/member", leaveProject);
route.delete("/:p_id/member/:m_id", deleteMember);

export default route;
