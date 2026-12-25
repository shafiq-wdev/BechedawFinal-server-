import { Router } from "express";
import Payment from "../models/Payment.js";
import { sellerListings, applications, orders, payments, paymentCallback } from "../controllers/sellerOrdersController.js";
import { verifyJWT, requireApprovedSeller, requireAdmin } from "../middleware/auth.js";

const r = Router();
r.post("/seller/listings", verifyJWT, requireApprovedSeller, sellerListings);
r.put("/seller/listings/:id", verifyJWT, requireApprovedSeller, sellerListings);
r.delete("/seller/listings/:id", verifyJWT, requireApprovedSeller, sellerListings);
r.get("/seller/listings", verifyJWT, requireApprovedSeller, sellerListings);

r.post("/applications", verifyJWT, applications);
r.get("/applications", verifyJWT, requireAdmin, applications);
r.patch("/applications/:id", verifyJWT, requireAdmin, applications);

r.get("/orders", verifyJWT, orders);
r.post("/orders", verifyJWT, orders);
r.get("/orders/:id", verifyJWT, orders);
r.patch("/orders/:id", verifyJWT, orders);

r.post("/payments", verifyJWT, payments);
r.post("/payments/callback", paymentCallback);
r.get("/payments/verify/:transactionId", async (req, res, next) => {
  try {
    const payment = await Payment.findOne({ transactionId: req.params.transactionId })
      .populate("order", "amount status paymentStatus paidAt")
      .lean();
    if (!payment) return res.status(404).json({ message: "Payment not found" });
    res.json({
      transactionId: payment.transactionId,
      status: payment.status,
      amount: payment.amount,
      currency: payment.currency,
      order: payment.order,
    });
  } catch (e) { next(e); }
});

export default r;
