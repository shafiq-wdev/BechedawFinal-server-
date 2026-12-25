import { userAnalytics, sellerAnalytics, adminAnalytics } from "../services/analyticsService.js";

export const user = async (req, res, next) => {
  try { res.json(await userAnalytics(req.user._id)); } catch (e) { next(e); }
};
export const seller = async (req, res, next) => {
  try { res.json(await sellerAnalytics(req.user._id)); } catch (e) { next(e); }
};
export const admin = async (req, res, next) => {
  try { res.json(await adminAnalytics()); } catch (e) { next(e); }
};
