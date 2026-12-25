import { z } from "zod";
import {
  createListing, updateListing, deleteListing, listMyListings,
} from "../services/listingService.js";
import { listApplications, submitApplication, decideApplication } from "../services/applicationService.js";
import { createOrder, listOrders, getOrder, updateOrderStatus, initiatePayment, verifyPaymentCallback } from "../services/orderService.js";
import {
  createListingSchema, updateListingSchema, applicationSchema, orderSchema, paymentSchema, paymentCallbackSchema,
} from "../validators/schemas.js";

export const sellerListings = async (req, res, next) => {
  try {
    if (req.method === "POST") {
      const body = createListingSchema.parse(req.body);
      res.status(201).json(await createListing(req.user._id, body));
      return;
    }
    if (req.params.id) {
      if (req.method === "PUT") {
        const body = updateListingSchema.parse(req.body);
        res.json(await updateListing(req.user._id, req.params.id, body));
      } else {
        res.json(await deleteListing(req.user._id, req.params.id));
      }
      return;
    }
    res.json(await listMyListings(req.user._id));
  } catch (e) { next(e); }
};

export const applications = async (req, res, next) => {
  try {
    if (req.method === "POST") {
      const body = applicationSchema.parse(req.body);
      res.status(201).json(await submitApplication(req.user._id, body));
      return;
    }
    if (req.params.id) {
      const decision = req.method === "PATCH" ? req.body?.decision : req.body?.status;
      if (req.method === "PATCH") {
        const body = z.object({ decision: z.enum(["approved", "rejected"]) }).parse(req.body);
        res.json(await decideApplication(req.params.id, body.decision, req.user._id));
      } else {
        res.json(await listApplications({ status: "pending" }));
      }
      return;
    }
    res.json(await listApplications(req.query.status ? { status: req.query.status } : {}));
  } catch (e) { next(e); }
};

export const orders = async (req, res, next) => {
  try {
    if (req.method === "POST") {
      const body = orderSchema.parse(req.body);
      res.status(201).json(await createOrder(req.user._id, body));
      return;
    }
    if (req.params.id && req.method === "PATCH") {
      const body = z.object({ status: z.enum(["confirmed", "shipped", "delivered", "cancelled"]) }).parse(req.body);
      res.json(await updateOrderStatus(req.params.id, body.status, req.user._id, req.user.role));
      return;
    }
    if (req.params.id) res.json(await getOrder(req.params.id, req.user._id, req.user.role));
    else res.json(await listOrders(req.user._id, req.user.role));
  } catch (e) { next(e); }
};

export const payments = async (req, res, next) => {
  try {
    const body = paymentSchema.parse(req.body);
    res.status(201).json(await initiatePayment(req.body.orderId, body.provider, body.transactionId));
  } catch (e) { next(e); }
};

export const paymentCallback = async (req, res, next) => {
  try {
    const body = paymentCallbackSchema.parse(req.body);
    res.json(await verifyPaymentCallback(body));
  } catch (e) { next(e); }
};