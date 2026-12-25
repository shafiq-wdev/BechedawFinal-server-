import mongoose from "mongoose";
const { Schema } = mongoose;

const paymentSchema = new Schema(
  {
    order: { type: Schema.Types.ObjectId, ref: "Order", required: true, index: true },
    provider: { type: String, enum: ["stripe", "sslcommerz"], required: true },
    method: String,
    transactionId: { type: String, required: true, unique: true, index: true },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: "BDT" },
    status: { type: String, enum: ["pending", "paid", "failed", "refunded"], default: "pending", index: true },
    gatewayResponse: Schema.Types.Mixed,
    meta: Schema.Types.Mixed,
  },
  { timestamps: true }
);

export default mongoose.model("Payment", paymentSchema);
