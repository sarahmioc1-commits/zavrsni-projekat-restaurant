import express from "express";
import Stripe from "stripe";
import { requireAuth } from "../middleware/auth.js";
import Order from "../models/Order.js";

const router = express.Router();

function getStripeSecretKey() {
  let key = process.env.STRIPE_SECRET_KEY ?? "";

  // skini navodnike ako ih je .env dodao
  key = key.replace(/^['"]|['"]$/g, "");

  // ukloni sve whitespace (space, \n, \r, \t) jer copy/paste zna ubaciti
  key = key.replace(/\s+/g, "").trim();

  return key;
}

let stripeClient = null;
function getStripe() {
  if (stripeClient) return stripeClient;

  const key = getStripeSecretKey();

  if (!key) {
    throw new Error("STRIPE_SECRET_KEY nije postavljen u .env");
  }
  if (!key.startsWith("sk_test_") && !key.startsWith("sk_live_")) {
    throw new Error(
      "STRIPE_SECRET_KEY izgleda pogrešno (mora počinjati sa sk_test_ ili sk_live_)"
    );
  }

  stripeClient = new Stripe(key);
  return stripeClient;
}

// POST /api/payments/create-intent
router.post("/create-intent", requireAuth, async (req, res) => {
  try {
    const { orderId } = req.body;

    if (!orderId) return res.status(400).json({ message: "Nedostaje orderId." });

    const order = await Order.findOne({ _id: orderId, userId: req.userId });
    if (!order) return res.status(404).json({ message: "Narudžba nije pronađena." });

    // amount u CENTIMA
    const amount = Math.round(Number(order.total || 0) * 100);
    if (!amount || amount < 50) {
      return res.status(400).json({ message: "Iznos narudžbe nije validan." });
    }

    const stripe = getStripe();

    const pi = await stripe.paymentIntents.create({
      amount,
      currency: (process.env.STRIPE_CURRENCY || "eur").toLowerCase(),
      automatic_payment_methods: { enabled: true },
      metadata: { orderId: String(order._id), userId: String(req.userId) },
    });

    return res.json({
      clientSecret: pi.client_secret,
      paymentIntentId: pi.id,
    });
  } catch (err) {
    console.error("CREATE INTENT ERROR:", err);
    return res.status(500).json({ message: "Greška pri kreiranju naplate." });
  }
});

// POST /api/payments/confirm
router.post("/confirm", requireAuth, async (req, res) => {
  try {
    const { orderId, paymentIntentId } = req.body;

    if (!orderId || !paymentIntentId) {
      return res.status(400).json({ message: "Nedostaju podaci." });
    }

    const order = await Order.findOne({ _id: orderId, userId: req.userId });
    if (!order) return res.status(404).json({ message: "Narudžba nije pronađena." });

    const stripe = getStripe();
    const pi = await stripe.paymentIntents.retrieve(paymentIntentId);

    // opcionalno: provjera statusa
    if (pi.status !== "succeeded" && pi.status !== "processing" && pi.status !== "requires_capture") {
      return res.status(400).json({ message: `PaymentIntent status: ${pi.status}` });
    }

    order.payment = {
      provider: "stripe",
      paymentIntentId: pi.id,
      status: pi.status,
    };
    order.isPaid = pi.status === "succeeded";
    if (order.isPaid) order.paidAt = new Date();

    await order.save();

    return res.json({ ok: true, status: pi.status });
  } catch (err) {
    console.error("CONFIRM ERROR:", err);
    return res.status(500).json({ message: "Greška pri potvrdi plaćanja." });
  }
});

export default router;
