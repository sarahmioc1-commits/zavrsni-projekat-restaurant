import express from "express";
import Reservation from "../models/Reservation.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

const ALLOWED_STATUSES = ["pending", "confirmed", "rejected", "cancelled"];

// POST /api/reservations (user)
router.post("/", requireAuth, async (req, res) => {
  try {
    const {
      name,
      phone,
      guests,
      dateTime,
      note = "",
      peopleCount,
      notes,
    } = req.body;

    const finalGuests = Number(guests ?? peopleCount ?? 0);

    if (!name || !phone || !finalGuests || !dateTime) {
      return res
        .status(400)
        .json({ message: "Nedostaju podaci za rezervaciju." });
    }

    const reservation = await Reservation.create({
      userId: req.userId,
      name,
      phone,
      guests: finalGuests,
      dateTime: new Date(dateTime),
      note: note || notes || "",
      status: "pending",
    });

    res.status(201).json(reservation);
  } catch (err) {
    console.error("RESERVATION CREATE ERROR:", err);
    res.status(500).json({ message: "Greška pri slanju rezervacije." });
  }
});

// GET /api/reservations/my (user)
router.get("/my", requireAuth, async (req, res) => {
  try {
    const list = await Reservation.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .lean();
    res.json(list);
  } catch (err) {
    console.error("RESERVATION MY ERROR:", err);
    res.status(500).json({ message: "Greška pri učitavanju rezervacija." });
  }
});

// GET /api/reservations (admin demo)
router.get("/", async (_req, res) => {
  try {
    const list = await Reservation.find().sort({ createdAt: -1 }).lean();
    res.json(list);
  } catch (err) {
    console.error("RESERVATION LIST ERROR:", err);
    res.status(500).json({ message: "Greška pri učitavanju rezervacija." });
  }
});

// PATCH /api/reservations/:id/status (admin demo)
router.patch("/:id/status", async (req, res) => {
  try {
    const { status } = req.body;

    if (!ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({ message: "Neispravan status." });
    }

    const updated = await Reservation.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Rezervacija nije pronađena." });
    }

    res.json(updated);
  } catch (err) {
    console.error("RESERVATION STATUS ERROR:", err);
    res.status(500).json({ message: "Greška pri ažuriranju statusa." });
  }
});

// DELETE /api/reservations/:id (admin demo)
router.delete("/:id", async (req, res) => {
  try {
    const deleted = await Reservation.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ message: "Rezervacija nije pronađena." });
    }

    res.json({ message: "Rezervacija obrisana." });
  } catch (err) {
    console.error("RESERVATION DELETE ERROR:", err);
    res.status(500).json({ message: "Greška pri brisanju rezervacije." });
  }
});

export default router;
