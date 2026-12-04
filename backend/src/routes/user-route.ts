import { Router } from "express";

// controllers
import {
  acceptInvite,
  changeUserName,
  declineInvite,
  getInvitation,
  getUserInfo,
  getUserProfile,
} from "../controllers/user/user-controller.js";

const route = Router();

route.get("/", getUserInfo);
route.get("/profile", getUserProfile);

route.get("/invitation", getInvitation);
route.post("/invitation/:inbox_id/accept", acceptInvite);
route.post("/invitation/:inbox_id/decline", declineInvite);

route.put("/user-name", changeUserName);

export default route;
