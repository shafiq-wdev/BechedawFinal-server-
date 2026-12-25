import { Router } from "express";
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

export default r;
