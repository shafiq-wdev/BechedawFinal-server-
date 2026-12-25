import { Router } from "express";
import User from "../models/User.js";
import Listing from "../models/Listing.js";
import Category from "../models/Category.js";
import Order from "../models/Order.js";
import Payment from "../models/Payment.js";
import Review from "../models/Review.js";
import { requireAdmin } from "../middleware/auth.js";

const r = Router();
r.use(requireAdmin);

r.get("/users", async (req, res, next) => {
  try {
    res.json(await User.find().select("-password").sort({ createdAt: -1 }).lean());
  } catch (e) { next(e); }
});

r.get("/sellers", async (req, res, next) => {
  try {
    res.json(await User.find({ role: "seller" }).select("-password").sort({ createdAt: -1 }).lean());
  } catch (e) { next(e); }
});

r.get("/listings", async (req, res, next) => {
  try {
    res.json(await Listing.find().populate("category", "name").populate("seller", "name email").sort({ createdAt: -1 }).lean());
  } catch (e) { next(e); }
});

r.patch("/listings/:id", async (req, res, next) => {
  try {
    const set = {};
    if (req.body.status) set.status = req.body.status;
    if (req.body.featured !== undefined) set.featured = req.body.featured;
    const listing = await Listing.findByIdAndUpdate(req.params.id, { $set: set }, { new: true }).lean();
    if (!listing) return res.status(404).json({ message: "Not found" });
    res.json(listing);
  } catch (e) { next(e); }
});

r.get("/categories", async (req, res, next) => {
  try {
    res.json(await Category.find().sort({ name: 1 }).lean());
  } catch (e) { next(e); }
});

r.post("/categories", async (req, res, next) => {
  try {
    res.status(201).json(await Category.create(req.body));
  } catch (e) { next(e); }
});

r.put("/categories/:id", async (req, res, next) => {
  try {
    const category = await Category.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true }).lean();
    if (!category) return res.status(404).json({ message: "Not found" });
    res.json(category);
  } catch (e) { next(e); }
});

r.delete("/categories/:id", async (req, res, next) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) return res.status(404).json({ message: "Not found" });
    res.json({ message: "Deleted" });
  } catch (e) { next(e); }
});

r.get("/orders", async (req, res, next) => {
  try {
    res.json(await Order.find().populate("listing", "title").populate("buyer", "name email").populate("seller", "name email").sort({ createdAt: -1 }).lean());
  } catch (e) { next(e); }
});

r.get("/transactions", async (req, res, next) => {
  try {
    res.json(await Payment.find().populate("order", "amount status").sort({ createdAt: -1 }).lean());
  } catch (e) { next(e); }
});

r.get("/reviews", async (req, res, next) => {
  try {
    res.json(await Review.find().populate("reviewer", "name email").populate("target", "name email").populate("listing", "title").sort({ createdAt: -1 }).lean());
  } catch (e) { next(e); }
});

export default r;
