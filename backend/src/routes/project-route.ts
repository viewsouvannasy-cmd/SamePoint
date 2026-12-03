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
} from "../controllers/project/project-controller.js";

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

export default route;
