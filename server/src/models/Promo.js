import mongoose from "mongoose";

const PromoSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true },
    kind: { type: String, enum: ["percent", "shipping"], default: "percent" },
    value: { type: Number, default: 0 },
    minSubtotal: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
    note: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.models.Promo || mongoose.model("Promo", PromoSchema);
