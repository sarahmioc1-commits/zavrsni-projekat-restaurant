import express from "express";
import jwt from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";
import User from "../models/User.js";

const router = express.Router();

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// POST /api/auth/login (phone)
router.post("/login", async (req, res) => {
  try {
    const { phone, name = "" } = req.body;

    if (!phone) {
      return res.status(400).json({ message: "Telefon je obavezan." });
    }

    let user = await User.findOne({ phone });

    if (!user) {
      user = await User.create({ phone, name, provider: "phone" });
    }

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    return res.json({
      token,
      user: {
        id: user._id,
        phone: user.phone,
        name: user.name,
        email: user.email ?? "",
        role: user.role ?? "user",
      },
    });
  } catch (err) {
    console.error("AUTH LOGIN ERROR:", err);
    return res
      .status(500)
      .json({ message: err.message || "Greška pri prijavi." });
  }
});

// POST /api/auth/google (Gmail/Google)
router.post("/google", async (req, res) => {
  try {
    const { credential } = req.body; // Google ID token
    if (!credential) {
      return res.status(400).json({ message: "Nedostaje credential." });
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    const googleId = payload?.sub;
    const email = payload?.email || "";
    const name = payload?.name || "";
    const avatar = payload?.picture || "";

    if (!googleId) {
      return res.status(401).json({ message: "Neispravan Google token." });
    }

    // Prvo po googleId, pa po email (ako postoji)
    let user =
      (await User.findOne({ googleId })) ||
      (email ? await User.findOne({ email }) : null);

    if (!user) {
      user = await User.create({
        googleId,
        email,
        name,
        avatar,
        provider: "google",
      });
    } else {
      // Dopuni ako fali
      user.googleId = user.googleId || googleId;
      user.email = user.email || email;
      user.name = user.name || name;
      user.avatar = user.avatar || avatar;
      user.provider = user.provider || "google";
      await user.save();
    }

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    return res.json({
      token,
      user: {
        id: user._id,
        phone: user.phone ?? "",
        name: user.name ?? "",
        email: user.email ?? "",
        role: user.role ?? "user",
        avatar: user.avatar ?? "",
      },
    });
  } catch (err) {
    console.error("AUTH GOOGLE ERROR:", err);
    return res
      .status(500)
      .json({ message: err.message || "Greška pri Google prijavi." });
  }
});

export default router;
