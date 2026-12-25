import Review from "../models/Review.js";
import Order from "../models/Order.js";
import User from "../models/User.js";
import { z } from "zod";

const schema = z.object({ order: z.string().min(1), rating: z.number().int().min(1).max(5), comment: z.string().optional() });

export const createReview = async (userId, body) => {
  const { order, rating, comment } = schema.parse(body);
  const delivered = await Order.findOne({ _id: order, buyer: userId, status: "delivered" });
  if (!delivered) throw Object.assign(new Error("Only delivered orders can be reviewed"), { status: 400 });
  if (await Review.exists({ order })) throw Object.assign(new Error("Order already reviewed"), { status: 409 });

  const review = await Review.create({
    order,
    reviewer: userId,
    target: delivered.seller,
    listing: delivered.listing,
    rating,
    comment,
  });

  const stats = await Review.aggregate([
    { $match: { target: delivered.seller } },
    { $group: { _id: null, avg: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);
  const avgRating = Math.round((stats[0]?.avg ?? rating) * 10) / 10;
  await User.findByIdAndUpdate(delivered.seller, { rating: avgRating, reviewCount: stats[0]?.count ?? 1 });

  return review;
};

export const listReviews = (userId, role) => {
  const filter = role === "seller" || role === "admin" ? { target: userId } : { reviewer: userId };
  return Review.find(filter).sort({ createdAt: -1 }).lean();
};

export const listForSeller = (sellerId) => Review.find({ target: sellerId }).sort({ createdAt: -1 }).lean();

export const sellerRating = async (sellerId) => {
  const [stats] = await Review.aggregate([
    { $match: { target: sellerId } },
    { $group: { _id: null, avg: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);
  return { rating: Math.round((stats?.avg ?? 0) * 10) / 10, count: stats?.count ?? 0 };
};
