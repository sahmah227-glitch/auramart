import mongoose from "mongoose";

const VariantSchema = new mongoose.Schema(
  {
    label: { type: String, required: true },
    stock: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const ColourSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    hex: { type: String, required: true },
  },
  { _id: false }
);

const ProductSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    category: { type: String, required: true, index: true },
    price: { type: Number, required: true },
    compareAt: { type: Number, default: null },
    summary: { type: String, default: "" },
    description: { type: String, default: "" },
    composition: { type: String, default: "" },
    care: { type: String, default: "" },
    fit: { type: String, default: "" },
    origin: { type: String, default: "Made in Egypt" },
    colours: { type: [ColourSchema], default: [] },
    sizes: { type: [VariantSchema], default: [] },
    images: { type: [String], default: [] },
    featured: { type: Boolean, default: false },
    isNew: { type: Boolean, default: false },
    active: { type: Boolean, default: true },
    sold: { type: Number, default: 0 },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

ProductSchema.index({ name: "text", summary: "text", description: "text" });

export default mongoose.models.Product || mongoose.model("Product", ProductSchema);
