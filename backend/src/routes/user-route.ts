import { Router } from "express";
import multer from "multer";

// controllers
import {
  acceptInvite,
  changeProfile,
  changeUserName,
  declineInvite,
  getInvitation,
  getUserInfo,
  getUserProfile,
} from "../controllers/user/user-controller.js";

const route = Router();

const upload = multer();

route.get("/", getUserInfo);
route.get("/profile", getUserProfile);

route.get("/invitation", getInvitation);
route.post("/invitation/:inbox_id/accept", acceptInvite);
route.post("/invitation/:inbox_id/decline", declineInvite);

route.put("/user-name", changeUserName);
route.put("/profile", upload.single("new_profile"), changeProfile);

export default route;
