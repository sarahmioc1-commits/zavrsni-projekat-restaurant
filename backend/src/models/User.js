import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    // PHONE login (postojeće)
    phone: {
      type: String,
      trim: true,
      unique: true,
      sparse: true, // bitno: da phone može biti prazan za Google korisnike
      default: "",
    },

    // GOOGLE login (novo)
    email: {
      type: String,
      trim: true,
      lowercase: true,
      unique: true,
      sparse: true, // bitno: da email može biti prazan za phone korisnike
      default: "",
    },
    googleId: {
      type: String,
      unique: true,
      sparse: true,
      default: "",
    },
    avatar: {
      type: String,
      default: "",
    },

    name: {
      type: String,
      default: "",
    },

    provider: {
      type: String,
      enum: ["phone", "google"],
      default: "phone",
    },

    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
