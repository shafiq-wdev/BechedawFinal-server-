import mongoose from "mongoose";
const { Schema } = mongoose;

const orderSchema = new Schema(
  {
    buyer: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    listing: { type: Schema.Types.ObjectId, ref: "Listing", required: true },
    seller: { type: Schema.Types.ObjectId, ref: "User", required: true },
    amount: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ["pending", "confirmed", "shipped", "delivered", "cancelled", "refunded"], default: "pending", index: true },
    paymentStatus: { type: String, enum: ["unpaid", "paid", "refunded", "failed"], default: "unpaid", index: true },
    shippingAddress: String,
    paidAt: Date,
  },
  { timestamps: true }
);

orderSchema.index({ buyer: 1, status: 1, createdAt: -1 });
orderSchema.index({ seller: 1, status: 1 });

export default mongoose.model("Order", orderSchema);
