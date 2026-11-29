import { Router } from "express";

// controllers
import {
  changeUserName,
  getInvitation,
  getUserInfo,
  getUserProfile,
} from "../controllers/user/user-controller.js";

const route = Router();

route.get("/", getUserInfo);
route.get("/profile", getUserProfile);
route.get("/invitation", getInvitation);

route.put("/user-name", changeUserName);

export default route;
