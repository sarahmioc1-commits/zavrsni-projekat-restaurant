import mongoose from "mongoose";

const addonSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const menuItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    category: {
      type: String,
      required: true,
      enum: ["PIZZA", "ROŠTILJ", "PASTA", "SALATA", "DESERT", "PIĆE", "OSTALO"],
      default: "OSTALO",
    },
    price: { type: Number, required: true, min: 0 },
    tags: [{ type: String }],
    imageUrl: { type: String, default: "" },
    available: { type: Boolean, default: true },

    // ✅ NOVO: prilozi (samo za jela koja ih imaju)
    addonsEnabled: { type: Boolean, default: false },
    addons: { type: [addonSchema], default: [] },
  },
  { timestamps: true }
);

export default mongoose.model("MenuItem", menuItemSchema);
