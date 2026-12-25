import mongoose from "mongoose";
const { Schema } = mongoose;

const listingSchema = new Schema(
  {
    seller: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    category: { type: Schema.Types.ObjectId, ref: "Category", required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: String,
    price: { type: Number, required: true, min: 0 },
    images: [String],
    condition: { type: String, enum: ["new", "like-new", "used", "refurbished"], default: "used" },
    status: { type: String, enum: ["pending", "approved", "rejected", "sold", "active"], default: "pending", index: true },
    location: String,
    views: { type: Number, default: 0 },
    featured: { type: Boolean, default: false },
    deletedAt: { type: Date, default: null },
  }
);

listingSchema.index({ status: 1, category: 1, createdAt: -1 });
listingSchema.index({ seller: 1, status: 1 });
listingSchema.index({ seller: 1, deletedAt: 1 });

export default mongoose.model("Listing", listingSchema);
