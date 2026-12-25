import Order from "../models/Order.js";
import Listing from "../models/Listing.js";
import Payment from "../models/Payment.js";
import crypto from "node:crypto";

const notFound = (m = "Order not found") => Object.assign(new Error(m), { status: 404 });

export const createOrder = async (buyerId, data) => {
  const listing = await Listing.findById(data.listing);
  if (!listing || listing.status !== "approved" || listing.deletedAt) throw Object.assign(new Error("Listing not available"), { status: 400 });
  if (String(listing.seller) === String(buyerId)) throw Object.assign(new Error("Cannot buy own listing"), { status: 400 });
  const existing = await Order.findOne({ listing: listing._id, buyer: buyerId, status: { $nin: ["cancelled"] } });
  if (existing) throw Object.assign(new Error("Order already exists"), { status: 409 });
  return Order.create({
    buyer: buyerId,
    listing: listing._id,
    seller: listing.seller,
    amount: listing.price,
    paymentStatus: "unpaid",
    status: "pending",
    shippingAddress: data.shippingAddress,
  });
};

export const listOrders = (userId, role) => {
  const filter = role === "admin" ? {} : role === "seller" ? { seller: userId } : { buyer: userId };
  return Order.find(filter).sort({ createdAt: -1 }).lean();
};

export const getOrder = (id, userId, role) =>
  Order.findOne(role === "admin" ? { _id: id } : { _id: id, $or: [{ buyer: userId }, { seller: userId }] }).lean() || Promise.reject(notFound());

export const updateOrderStatus = async (orderId, status, actorId, role) => {
  const order = await Order.findById(orderId);
  if (!order) throw notFound();
  if (role === "seller" && String(order.seller) !== String(actorId)) throw Object.assign(new Error("Forbidden"), { status: 403 });
  if (role === "buyer" && String(order.buyer) !== String(actorId)) throw Object.assign(new Error("Forbidden"), { status: 403 });
  const allowed = role === "buyer" ? ["cancelled"] : role === "seller" ? ["confirmed", "shipped", "delivered"] : ["confirmed", "shipped", "delivered", "cancelled"];
  if (!allowed.includes(status)) throw Object.assign(new Error("Invalid transition"), { status: 400 });
  order.status = status;
  return order.save();
};

export const initiatePayment = async (orderId, provider, transactionId) => {
  const order = await Order.findById(orderId);
  if (!order) throw notFound();
  if (order.status === "cancelled" || order.paymentStatus === "failed") throw Object.assign(new Error("Order not payable"), { status: 400 });
  const existing = await Payment.findOne({ order: order._id, status: "completed" });
  if (existing) throw Object.assign(new Error("Order already paid"), { status: 409 });
  const txId = transactionId || `pay_${order._id}_${crypto.randomBytes(8).toString("hex")}`;
  if (await Payment.exists({ transactionId: txId })) throw Object.assign(new Error("Duplicate transactionId"), { status: 409 });
  return Payment.create({
    order: order._id,
    provider,
    transactionId: txId,
    amount: order.amount,
    currency: "BDT",
    status: "pending",
  });
};

export const verifyPaymentCallback = async ({ provider, transactionId, signature }) => {
  const secret = process.env.PAYMENT_SECRET || process.env.BETTER_AUTH_SECRET;
  const expected = crypto.createHmac("sha256", secret).update(transactionId).digest("hex");
  if (signature !== expected) throw Object.assign(new Error("Invalid callback signature"), { status: 401 });

  const payment = await Payment.findOne({ transactionId, provider });
  if (!payment) throw notFound("Payment not found");
  if (payment.status === "completed") throw Object.assign(new Error("Payment already completed"), { status: 409 });

  const order = await Order.findById(payment.order);
  if (!order) throw notFound();
  if (order.status === "cancelled") throw Object.assign(new Error("Order cancelled"), { status: 400 });
  if (order.paymentStatus === "paid") throw Object.assign(new Error("Order already paid"), { status: 409 });
  if (payment.status === "failed") throw Object.assign(new Error("Payment failed"), { status: 400 });

  payment.status = "completed";
  payment.meta = { ...(payment.meta || {}), verifiedAt: new Date() };
  await payment.save();

  order.paymentStatus = "paid";
  order.status = "confirmed";
  order.paidAt = new Date();
  await order.save();
  return { payment, order };
};
