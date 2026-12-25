import Category from "../models/Category.js";
import Listing from "../models/Listing.js";
import Order from "../models/Order.js";

export const listCategories = () => Category.find({ isActive: true }).sort({ name: 1 }).lean();
export const createCategory = (data) => Category.create(data);

export const searchListings = async (q) => {
  const filter = { status: "approved", deletedAt: null };
  if (q.search) {
    const re = new RegExp(q.search, "i");
    filter.$or = [{ title: re }, { description: re }];
  }
  if (q.category) filter.category = q.category;
  if (q.condition) filter.condition = q.condition;
  if (q.location) filter.location = new RegExp(q.location, "i");
  if (q.featured != null) filter.featured = q.featured;
  if (q.minPrice != null || q.maxPrice != null) {
    filter.price = {};
    if (q.minPrice != null) filter.price.$gte = Number(q.minPrice);
    if (q.maxPrice != null) filter.price.$lte = Number(q.maxPrice);
  }
  const sortMap = {
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    newest: { createdAt: -1 },
    views: { views: -1 },
  };
  const sort = sortMap[q.sort] || { createdAt: -1 };
  const page = Math.max(1, Number(q.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(q.limit) || 12));
  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    Listing.find(filter).sort(sort).skip(skip).limit(limit).populate("category", "name slug").populate("seller", "name").lean(),
    Listing.countDocuments(filter),
  ]);
  return { items, total, page, limit, pages: Math.ceil(total / limit) };
};

export const getListing = (id) => Listing.findById(id).populate("category").populate("seller", "name email");
export const incrementViews = (id) => Listing.findByIdAndUpdate(id, { $inc: { views: 1 } });

export const createListing = async (sellerId, data) => {
  const listing = await Listing.create({ ...data, seller: sellerId, status: "pending" });
  return listing;
};

export const updateListing = async (sellerId, listingId, data) => {
  const listing = await Listing.findOne({ _id: listingId, seller: sellerId, deletedAt: null });
  if (!listing) throw Object.assign(new Error("Listing not found"), { status: 404 });
  const editable = { title: data.title, description: data.description, price: data.price, images: data.images, condition: data.condition, category: data.category, location: data.location };
  Object.keys(editable).forEach((k) => { if (editable[k] !== undefined) listing[k] = editable[k]; });
  listing.status = "pending";
  return listing.save();
};

export const deleteListing = async (sellerId, listingId) => {
  const listing = await Listing.findOne({ _id: listingId, seller: sellerId, deletedAt: null });
  if (!listing) throw Object.assign(new Error("Listing not found"), { status: 404 });
  const orders = await Order.countDocuments({ listing: listingId, status: { $nin: ["cancelled"] } });
  if (orders > 0) {
    listing.deletedAt = new Date();
    return listing.save();
  }
  return Listing.findByIdAndDelete(listingId);
};

export const listMyListings = (sellerId) =>
  Listing.find({ seller: sellerId }).sort({ createdAt: -1 }).lean();
