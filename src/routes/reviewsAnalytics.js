import { Router } from "express";
import { createReviewController, listReviewsController, ratingController } from "../controllers/reviewsController.js";
import { user, seller, admin } from "../controllers/analyticsController.js";
import { verifyJWT, requireAdmin, requireSeller, requireApprovedSeller } from "../middleware/auth.js";

const r = Router();
r.post("/reviews", verifyJWT, createReviewController);
r.get("/reviews", verifyJWT, listReviewsController);
r.get("/reviews/:targetId", verifyJWT, ratingController);
r.get("/analytics/user", verifyJWT, user);
r.get("/analytics/seller", verifyJWT, requireSeller, seller);
r.get("/analytics/admin", verifyJWT, requireAdmin, admin);

export default r;
