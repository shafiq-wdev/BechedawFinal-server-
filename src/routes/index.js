import { Router } from "express";
import { getCategories, postCategory, getListings, getListingById } from "../controllers/listingsController.js";
import { verifyJWT, requireAdmin } from "../middleware/auth.js";

const r = Router();
r.get("/categories", getCategories);
r.post("/categories", ...requireAdmin, postCategory);
r.get("/listings", getListings);
r.get("/listings/:id", getListingById);
export default r;
