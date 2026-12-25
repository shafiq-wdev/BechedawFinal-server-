import { listCategories, createCategory, searchListings, getListing, incrementViews } from "../services/listingService.js";
import { listingQuerySchema } from "../validators/schemas.js";

export const getCategories = async (req, res, next) => {
  try { res.json(await listCategories()); } catch (e) { next(e); }
};
export const postCategory = async (req, res, next) => {
  try { res.status(201).json(await createCategory(req.body)); } catch (e) { next(e); }
};
export const getListings = async (req, res, next) => {
  try {
    const q = listingQuerySchema.parse(req.query);
    res.json(await searchListings(q));
  } catch (e) { next(e); }
};
export const getListingById = async (req, res, next) => {
  try {
    const listing = await getListing(req.params.id);
    if (!listing || listing.status !== "approved") return res.status(404).json({ message: "Not found" });
    incrementViews(req.params.id);
    res.json(listing);
  } catch (e) { next(e); }
};
