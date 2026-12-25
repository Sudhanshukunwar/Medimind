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

// Only comparison routes bypass saving. Authentication and model inputs stay identical.
function compare(req, res, next) {
  req.comparison = true;
  next();
}
router.post("/compare/heart", allowGuest(verifyJWT), compare, heartpred);
router.post("/compare/diabetes", allowGuest(verifyJWT), compare, diabetespred);
router.post("/compare/lung", allowGuest(verifyJWT), compare, upload.single("image"), lungpred);
router.post("/compare/breast", allowGuest(verifyJWT), compare, upload.single("image"), breastpred);

export default router;
