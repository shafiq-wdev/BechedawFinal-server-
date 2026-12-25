import SellerApplication from "../models/SellerApplication.js";
import User from "../models/User.js";

const apply = (status) => Object.assign(new Error(status === "approved" ? "Seller already approved" : "Invalid transition"), { status: 409 });

export const listApplications = (filter = {}) =>
  SellerApplication.find(filter).populate("user", "name email sellerStatus").sort({ createdAt: -1 }).lean();

export const submitApplication = (userId, data) => SellerApplication.create({ ...data, user: userId, status: "pending" });

export const decideApplication = async (applicationId, decision, adminId) => {
  const app = await SellerApplication.findById(applicationId);
  if (!app) throw Object.assign(new Error("Application not found"), { status: 404 });
  if (app.status !== "pending") throw Object.assign(new Error("Application already decided"), { status: 409 });
  if (!["approved", "rejected"].includes(decision)) throw Object.assign(new Error("Invalid decision"), { status: 400 });
  app.status = decision;
  app.reviewedBy = adminId;
  app.reviewedAt = new Date();
  await app.save();
  if (decision === "approved") {
    await User.findByIdAndUpdate(app.user, { role: "seller", sellerStatus: "approved" });
  } else {
    await User.findByIdAndUpdate(app.user, { sellerStatus: "rejected" });
  }
  return app;
};
