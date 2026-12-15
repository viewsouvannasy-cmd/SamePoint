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
  removeProfile,
} from "../controllers/user/user-controller.js";

// middleware
import { overVerifyAccessToken } from "../middlewares/token/verifyAccessToken.js";

const route = Router();

const upload = multer({
  limits: { fileSize: 5 * 1024 * 1024 },
});

route.get("/", getUserInfo);
route.get("/profile", getUserProfile);

route.get("/invitation", getInvitation);
route.post("/invitation/:inbox_id/accept", acceptInvite);
route.post("/invitation/:inbox_id/decline", declineInvite);

route.put("/user-name", changeUserName);

// the upload middleware is overwrite the body from the first verify
// so we have to over verify to get user data back
route.put(
  "/profile",
  upload.single("new_profile"),
  overVerifyAccessToken,
  changeProfile,
);

route.delete("/profile", removeProfile);

export default route;
