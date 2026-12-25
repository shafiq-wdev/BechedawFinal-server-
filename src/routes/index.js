import { Router } from "express";
import { getCategories, postCategory, getListings, getListingById } from "../controllers/listingsController.js";
import { requireAdmin } from "../middleware/auth.js";
import sellerOrders from "./sellerOrders.js";

const r = Router();
r.get("/categories", getCategories);
r.post("/categories", ...requireAdmin, postCategory);
r.get("/listings", getListings);
r.get("/listings/:id", getListingById);
r.use(sellerOrders);
export default r;
