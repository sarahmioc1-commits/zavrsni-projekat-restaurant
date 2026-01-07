import mongoose from "mongoose";

const orderItemAddonSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const orderItemSchema = new mongoose.Schema(
  {
    menuItemId: { type: mongoose.Schema.Types.ObjectId, ref: "MenuItem" },
    name: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    qty: { type: Number, required: true, min: 1 },

    addons: { type: [orderItemAddonSchema], default: [] },
    note: { type: String, default: "" },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    type: {
      type: String,
      enum: ["DELIVERY", "PICKUP"],
      default: "DELIVERY",
    },

    customer: {
      name: { type: String, required: true, trim: true },
      phone: { type: String, required: true, trim: true },
      address: { type: String, default: "", trim: true },
    },

    items: { type: [orderItemSchema], required: true },
    total: { type: Number, required: true, min: 0 },
    note: { type: String, default: "" },

    status: {
      type: String,
      enum: ["received", "preparing", "on_the_way", "delivered", "cancelled"],
      default: "received",
    },

    // ✅ PAYMENT (novo)
    paymentMethod: {
      type: String,
      enum: ["COD", "CARD"], // COD = pouzeće, CARD = online kartica
      default: "COD",
    },

    paymentStatus: {
      type: String,
      enum: ["PENDING", "PAID", "FAILED", "REFUNDED"],
      default: "PENDING",
    },

    // optional meta za karticu (Stripe/PayPal/Monri itd)
    payment: {
      provider: { type: String, default: "" }, // npr "stripe"
      paymentId: { type: String, default: "" }, // chargeId/paymentIntentId...
      clientSecret: { type: String, default: "" }, // ako ti treba (obično se ne čuva)
      paidAt: { type: Date },
    },
  },
  { timestamps: true }
);

export default mongoose.model("Order", orderSchema);
