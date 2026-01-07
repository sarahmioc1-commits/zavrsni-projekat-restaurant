import express from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = express.Router();

// POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { phone, name = "" } = req.body;

    if (!phone) {
      return res.status(400).json({ message: "Telefon je obavezan." });
    }

    let user = await User.findOne({ phone });

    if (!user) {
      user = await User.create({ phone, name });
    }

    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      token,
      user: {
        id: user._id,
        phone: user.phone,
        name: user.name,
      },
    });
  } catch (err) {
  console.error("AUTH LOGIN ERROR:", err);
  res.status(500).json({ message: err.message || "Greška pri prijavi." });
}

});

export default router;
