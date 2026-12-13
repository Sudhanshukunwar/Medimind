import { allowGuest, startGuest } from "../utils/guest.js";
import { Router } from "express";
import {
  loginUser,
  logoutUser,
  registerUser,
  refreshAccessToken,
  changeCurrentPassword,
  getCurrentUser,
  updateAccountDetails,
  getProfile,
} from "../controllers/user.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.route("/register").post(registerUser);

router.post("/guest", startGuest);
router.route("/login").post(loginUser);

//secured routes
router.route("/logout").post(allowGuest(verifyJWT), logoutUser);
router.route("/refresh-token").post(refreshAccessToken);
router.route("/change-password").post(verifyJWT, changeCurrentPassword);
router.route("/current-user").get(getCurrentUser);
router.route("/update-account").patch(verifyJWT, updateAccountDetails);

// THIS IS THE FINAL FIX: The verifyJWT middleware is removed from this line
router.route("/profile").get(getProfile);

export default router;
