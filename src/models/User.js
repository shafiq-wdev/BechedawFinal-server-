import mongoose from "mongoose";
const { Schema } = mongoose;

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, index: true },
    password: { type: String, select: false },
    role: { type: String, enum: ["admin", "user", "seller"], default: "user", index: true },
    sellerStatus: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0 },
    image: String,
    phone: String,
    address: String,
  },
  { timestamps: true }
);

userSchema.index({ role: 1, sellerStatus: 1 });

export default mongoose.model("User", userSchema);
export { userSchema };
