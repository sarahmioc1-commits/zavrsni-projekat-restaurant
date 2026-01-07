import express from "express";
import Order from "../models/Order.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

// POST /api/orders (user) mora biti ulogovan
router.post("/", requireAuth, async (req, res) => {
  try {
    const {
      customer,
      items,
      note = "",
      type = "DELIVERY",

      // ✅ payment (novo)
      paymentMethod = "COD", // "COD" ili "CARD"
    } = req.body;

    if (!customer?.name || !customer?.phone) {
      return res.status(400).json({ message: "Nedostaju ime ili telefon." });
    }

    if (type !== "DELIVERY" && type !== "PICKUP") {
      return res.status(400).json({ message: "Neispravan tip narudžbe." });
    }

    if (type === "DELIVERY" && !customer?.address) {
      return res.status(400).json({ message: "Nedostaje adresa dostave." });
    }

    const allowedPayment = ["COD", "CARD"];
    if (!allowedPayment.includes(paymentMethod)) {
      return res.status(400).json({ message: "Neispravan način plaćanja." });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Korpa je prazna." });
    }

    const normalizedItems = items.map((it) => {
      const basePrice = Number(it.price ?? it.priceSnapshot ?? 0);
      const qty = Math.max(1, Number(it.qty ?? 1));

      const addons = Array.isArray(it.addons)
        ? it.addons.map((a) => ({
            name: String(a.name || "").trim(),
            price: Number(a.price || 0),
          }))
        : [];

      const cleanAddons = addons.filter((a) => a.name && a.price >= 0);

      const addonsSum = cleanAddons.reduce((s, a) => s + Number(a.price || 0), 0);

      return {
        menuItemId: it.menuItemId,
        name: it.name ?? it.nameSnapshot ?? "",
        price: basePrice,
        qty,
        addons: cleanAddons,
        note: it.note || "",
        _calc: {
          lineTotal: (basePrice + addonsSum) * qty,
        },
      };
    });

    const total = normalizedItems.reduce((sum, it) => sum + it._calc.lineTotal, 0);

    // ✅ logika statusa plaćanja:
    // - COD: ostaje PENDING (platiće kad dođe dostava / preuzimanje)
    // - CARD: takođe PENDING dok ne potvrdiš payment provider (to radimo kasnije)
    const initialPaymentStatus = "PENDING";

    const order = await Order.create({
      userId: req.userId,

      type,

      customer: {
        name: customer.name,
        phone: customer.phone,
        address: type === "DELIVERY" ? customer.address : "",
      },

      items: normalizedItems.map((it) => ({
        menuItemId: it.menuItemId,
        name: it.name,
        price: Number(it.price || 0),
        qty: Number(it.qty || 1),
        addons: it.addons,
        note: it.note || "",
      })),

      total: Number(total.toFixed(2)),
      note,

      status: "received",

      // ✅ payment (novo)
      paymentMethod,
      paymentStatus: initialPaymentStatus,
    });

    res.status(201).json(order);
  } catch (err) {
    console.error("ORDER CREATE ERROR:", err);
    res.status(500).json({ message: "Greška pri slanju narudžbe." });
  }
});

// GET /api/orders/my  (user) samo moje narudžbe
router.get("/my", requireAuth, async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .lean();

    res.json(orders);
  } catch (err) {
    console.error("ORDER MY ERROR:", err);
    res.status(500).json({ message: "Greška pri učitavanju mojih narudžbi." });
  }
});

// GET /api/orders (admin) — za sad bez autha
router.get("/", async (_req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 }).lean();
    res.json(orders);
  } catch (err) {
    console.error("ORDER LIST ERROR:", err);
    res.status(500).json({ message: "Greška pri učitavanju narudžbi." });
  }
});

// PATCH /api/orders/:id/status (admin) — za sad bez autha
router.patch("/:id/status", async (req, res) => {
  try {
    const { status } = req.body;

    const allowed = ["received", "preparing", "on_the_way", "delivered", "cancelled"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: "Neispravan status." });
    }

    const updated = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true });

    if (!updated) {
      return res.status(404).json({ message: "Narudžba nije pronađena." });
    }

    res.json(updated);
  } catch (err) {
    console.error("ORDER STATUS ERROR:", err);
    res.status(500).json({ message: "Greška pri ažuriranju statusa." });
  }
});

// DELETE /api/orders/:id (admin) — ograničeno brisanje
router.delete("/:id", async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: "Narudžba nije pronađena." });
    }

    const allowedToDelete = ["delivered", "cancelled"];
    if (!allowedToDelete.includes(order.status)) {
      return res.status(400).json({
        message: "Brisanje je dozvoljeno samo za isporučene ili otkazane narudžbe.",
      });
    }

    await Order.findByIdAndDelete(req.params.id);
    res.json({ message: "Narudžba obrisana." });
  } catch (err) {
    console.error("ORDER DELETE ERROR:", err);
    res.status(500).json({ message: "Greška pri brisanju narudžbe." });
  }
});

export default router;
