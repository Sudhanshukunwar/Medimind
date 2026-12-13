import { allowGuest } from "../utils/guest.js";
import { Router } from "express";
import {
  heartpred,
  diabetespred,
  lungpred,
  upload,
  breastpred,
} from "../controllers/pred.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// Secured routes
router.route("/heart-pred").post(allowGuest(verifyJWT), heartpred);
router.route("/diabetes-pred").post(allowGuest(verifyJWT), diabetespred);
router
  .route("/lung-pred")
  .post(allowGuest(verifyJWT), upload.single("image"), lungpred);
router
  .route("/breast-pred")
  .post(allowGuest(verifyJWT), upload.single("image"), breastpred);

export default router;
