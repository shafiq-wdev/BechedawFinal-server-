import Review from "../models/Review.js";
import Order from "../models/Order.js";
import User from "../models/User.js";

export const userAnalytics = (userId) =>
  Promise.all([
    Order.aggregate([
      { $match: { buyer: userId } },
      { $group: { _id: "$status", count: { $sum: 1 }, total: { $sum: "$amount" } } },
      { $sort: { _id: 1 } },
    ]),
    Order.aggregate([
      { $match: { buyer: userId, paymentStatus: "paid" } },
      { $group: { _id: null, totalSpent: { $sum: "$amount" }, orders: { $sum: 1 } } },
      { $project: { _id: 0, totalSpent: 1, orders: 1 } },
    ]),
    Order.aggregate([
      { $match: { buyer: userId } },
      { $group: { _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    Review.countDocuments({ reviewer: userId }),
  ]).then(([statuses, spend, monthlyOrders, reviewCount]) => ({ statuses, ...spend[0], monthlyOrders, reviewCount }));

export const sellerAnalytics = (sellerId) =>
  Promise.all([
    Listing.aggregate([
      { $match: { seller: sellerId } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    Order.aggregate([
      { $match: { seller: sellerId } },
      { $group: { _id: "$status", count: { $sum: 1 }, revenue: { $sum: "$amount" } } },
    ]),
    Order.aggregate([
      { $match: { seller: sellerId, paymentStatus: "paid" } },
      { $group: { _id: null, totalRevenue: { $sum: "$amount" }, orders: { $sum: 1 } } },
    ]),
    Order.aggregate([
      { $match: { seller: sellerId, paymentStatus: "paid" } },
      { $group: { _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } }, revenue: { $sum: "$amount" }, orders: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
  ]).then(([listings, statuses, revenue, monthly]) => ({ listings, statuses, ...revenue[0], monthly }));

export const adminAnalytics = () =>
  Promise.all([
    Order.aggregate([
      { $group: { _id: null, orders: { $sum: 1 }, revenue: { $sum: "$amount" } } },
      { $project: { _id: 0, orders: 1, revenue: 1 } },
    ]),
    User.aggregate([
      { $match: { sellerStatus: "pending" } },
      { $count: "pendingSellers" },
    ]),
    Order.aggregate([
      { $group: { _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } }, orders: { $sum: 1 }, revenue: { $sum: "$amount" } } },
      { $sort: { _id: 1 } },
    ]),
    Order.aggregate([
      { $match: { paymentStatus: "paid" } },
      { $lookup: { from: "listings", localField: "listing", foreignField: "_id", as: "listing" } },
      { $unwind: "$listing" },
      { $lookup: { from: "categories", localField: "listing.category", foreignField: "_id", as: "category" } },
      { $unwind: "$category" },
      { $group: { _id: "$category._id", categoryName: { $first: "$category.name" }, revenue: { $sum: "$amount" }, orders: { $sum: 1 } } },
      { $sort: { revenue: -1 } },
      { $limit: 10 },
    ]),
    User.aggregate([
      { $match: { sellerStatus: "approved" } },
      { $group: { _id: null, sellers: { $sum: 1 } } },
    ]),
  ]).then(([totals, pendingSellers, trends, topCategories, sellers]) => ({
    totals: totals[0] || { orders: 0, revenue: 0 },
    pendingSellers: pendingSellers[0]?.pendingSellers ?? 0,
    sellers: sellers[0]?.sellers ?? 0,
    trends,
    topCategories,
  }));