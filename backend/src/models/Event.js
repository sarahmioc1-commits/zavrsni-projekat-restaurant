const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },

    dateTime: { type: Date, required: true },

    location: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },

    price: { type: Number, default: 0, min: 0 },

    capacity: { type: Number, required: true, min: 1 },
    reservedCount: { type: Number, default: 0, min: 0 },

    status: {
      type: String,
      enum: ["draft", "published", "closed"],
      default: "draft",
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: false, // kasnije kad napravimo User model, promijenit ćemo u true
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Event", eventSchema);
