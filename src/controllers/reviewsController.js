import { createReview, listReviews, listForSeller, sellerRating } from "../services/reviewService.js";
import { z } from "zod";

export const createReviewController = async (req, res, next) => {
  try {
    res.status(201).json(await createReview(req.user._id, req.body));
  } catch (e) { next(e); }
};

export const listReviewsController = async (req, res, next) => {
  try {
    if (req.params.targetId) res.json(await listForSeller(req.params.targetId));
    else if (req.user.role === "seller" || req.user.role === "admin") res.json(await listReviews(req.user._id, req.user.role));
    else res.json(await listReviews(req.user._id, req.user.role));
  } catch (e) { next(e); }
};

export const ratingController = async (req, res, next) => {
  try { res.json(await sellerRating(req.params.targetId)); } catch (e) { next(e); }
};
