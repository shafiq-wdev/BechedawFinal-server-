import mongoose from "mongoose";
const { Schema } = mongoose;

const sellerApplicationSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    businessName: String,
    businessDescription: String,
    nidOrDocument: String,
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending", index: true },
    note: String,
    documents: [String],
    reviewedBy: { type: Schema.Types.ObjectId, ref: "User" },
    reviewedAt: Date,
  },
  { timestamps: true }
);

export default mongoose.model("SellerApplication", sellerApplicationSchema);
