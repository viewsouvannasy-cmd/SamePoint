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
} from "../controllers/project/project-controller.js";
import { leaveProject } from "../controllers/project/members/member-controller.js";

const route = Router();

route.get("/", getProjectList);

route.post("/", createProject);
route.post("/search", searchProject);

// project project detail
route.get("/:p_id/detail", getProjectDetailData);

route.post("/:p_id/search", searchUserToJoinPorject);
route.post("/:p_id/invitation", sendInvitation);

route.put("/:p_id", updateProject);
route.put("/:p_id/archive", switchArchiveProject);

route.delete("/:p_id", deleteProject);

// member
route.delete("/:p_id/member", leaveProject);

export default route;
