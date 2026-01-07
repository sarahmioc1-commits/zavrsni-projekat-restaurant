import express from "express";
import MenuItem from "../models/MenuItem.js";

const router = express.Router();

// GET /api/menu?search=&category=&sort=
router.get("/", async (req, res) => {
  try {
    const { search = "", category = "ALL", sort = "popular" } = req.query;

    const q = {};
    if (category && category !== "ALL") q.category = category;

    if (search) {
      q.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    let query = MenuItem.find(q).lean();

    if (sort === "price_asc") query = query.sort({ price: 1 });
    if (sort === "price_desc") query = query.sort({ price: -1 });
    if (sort === "newest") query = query.sort({ createdAt: -1 });
    // "popular" ostaje default (kasnije možemo dodati popularity field)

    const items = await query;
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: "Greška pri učitavanju menija." });
  }
});

export default router;
