// library
import { Router } from "express";

// controllers
import {
  handleLogOutMobile,
  updateExpoPushToken,
} from "../controllers/auth/auth-controller-mobile.js";

// middleware
import checkHeaderToken from "../middlewares/token/checkHeaderToken.js";
import verifyAccessToken from "../middlewares/token/verifyAccessToken.js";

const route = Router();

route.get("/mobile/logout", checkHeaderToken, handleLogOutMobile);

route.put("/mobile/push-token", verifyAccessToken, updateExpoPushToken);

export default route;
