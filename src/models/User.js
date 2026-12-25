import mongoose from "mongoose";
const { Schema } = mongoose;

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, index: true },
    password: { type: String, select: false },
    profileImage: String,
    phone: String,
    address: String,
    role: { type: String, enum: ["admin", "user", "seller"], default: "user", index: true },
    sellerStatus: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
    businessName: String,
    businessDescription: String,
    isBanned: { type: Boolean, default: false },
    wishlist: [{ type: Schema.Types.ObjectId, ref: "Listing" }],
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0 },
    image: String,
  },
  { timestamps: true }
);

userSchema.index({ role: 1, sellerStatus: 1 });

export default mongoose.model("User", userSchema);
export { userSchema };
