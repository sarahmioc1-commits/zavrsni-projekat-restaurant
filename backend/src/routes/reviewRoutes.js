import express from "express";
import Review from "../models/review.js"; // ✅ ISPRAVLJENO (mala slova)
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

// POST /api/reviews (ulogovan korisnik)
router.post("/", requireAuth, async (req, res) => {
  try {
    const { rating, comment = "" } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: "Ocjena mora biti između 1 i 5." });
    }

    const existingReview = await Review.findOne({ user: req.userId });

    if (existingReview) {
      return res
        .status(400)
        .json({ message: "Već ste ostavili recenziju." });
    }

    const review = await Review.create({
      user: req.userId,
      rating,
      comment,
    });

    res.status(201).json(review);
  } catch (error) {
    res.status(500).json({ message: "Greška pri dodavanju recenzije." });
  }
});

// GET /api/reviews (javno)
router.get("/", async (_req, res) => {
  try {
    const reviews = await Review.find()
      .populate("user", "name")
      .sort({ createdAt: -1 });

    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: "Greška pri dohvaćanju recenzija." });
  }
});

export default router;
