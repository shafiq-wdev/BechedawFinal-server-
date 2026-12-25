import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const verifyJWT = async (req, res, next) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : req.cookies?.token;
  if (!token) return res.status(401).json({ message: "Unauthorized" });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || process.env.BETTER_AUTH_SECRET);
    const user = await User.findById(payload.sub || payload.id || payload.userId).select("-password");
    if (!user) return res.status(401).json({ message: "Unauthorized" });
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ message: "Invalid token" });
  }
};

export const requireRole = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) return res.status(403).json({ message: "Forbidden" });
  next();
};

export const requireApprovedSeller = (req, res, next) => {
  if (!req.user || req.user.role !== "seller" || req.user.sellerStatus !== "approved")
    return res.status(403).json({ message: "Seller not approved" });
  next();
};

export const requireAdmin = [verifyJWT, requireRole("admin")];
export const requireSeller = [verifyJWT, requireRole("seller"), requireApprovedSeller];
export const requireUser = [verifyJWT, requireRole("user", "seller", "admin")];

export const isOwner = (req, res, next) => {
  const ownerId = req.params.userId || req.body?.userId || req.resourceOwner;
  if (ownerId && String(ownerId) !== String(req.user?._id)) return res.status(403).json({ message: "Not owner" });
  next();
};
