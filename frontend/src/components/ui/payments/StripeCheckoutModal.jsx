import { useEffect, useMemo, useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  PaymentElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";
import { paymentsApi } from "../../../api/paymentsApi.js";

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

function Inner({ orderId, onClose, pushToast }) {
  const stripe = useStripe();
  const elements = useElements();

  const [submitting, setSubmitting] = useState(false);

  const pay = async () => {
    if (!stripe || !elements || submitting) return;

    try {
      setSubmitting(true);

      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: {},
        redirect: "if_required",
      });

      if (error) {
        throw new Error(error.message || "Plaćanje nije uspjelo.");
      }

      if (paymentIntent?.status !== "succeeded") {
        throw new Error("Plaćanje nije završeno.");
      }

      await paymentsApi.confirm({
        orderId,
        paymentIntentId: paymentIntent.id,
      });

      pushToast?.("success", "Plaćanje uspješno. Narudžba je potvrđena.");
      onClose?.();
    } catch (e) {
      pushToast?.("error", e?.message || "Greška pri plaćanju.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: 12, color: "var(--muted)", fontSize: 13 }}>
        Unesi podatke kartice i potvrdi plaćanje.
      </div>

      <div
        style={{
          border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: 12,
          padding: 12,
        }}
      >
        <PaymentElement />
      </div>

      <div className="actions" style={{ marginTop: 14 }}>
        <button className="btn" onClick={onClose} disabled={submitting}>
          Zatvori
        </button>
        <button
          className="btn btn--primary"
          onClick={pay}
          disabled={!stripe || !elements || submitting}
        >
          {submitting ? "Plaćam..." : "Plati"}
        </button>
      </div>
    </div>
  );
}

export default function StripeCheckoutModal({
  orderId,
  open,
  onClose,
  pushToast,
}) {
  const [clientSecret, setClientSecret] = useState("");
  const [loading, setLoading] = useState(false);

  const options = useMemo(
    () => ({
      clientSecret,
      appearance: { theme: "night" },
    }),
    [clientSecret]
  );

  useEffect(() => {
    if (!open || !orderId) return;

    let alive = true;

    (async () => {
      try {
        setLoading(true);
        setClientSecret("");

        const data = await paymentsApi.createIntent({ orderId });
        if (!alive) return;

        setClientSecret(data.clientSecret);
      } catch (e) {
        pushToast?.("error", e?.message || "Greška pri kreiranju naplate.");
        onClose?.();
      } finally {
        if (alive) setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [open, orderId, pushToast, onClose]);

  if (!open) return null;

  if (loading || !clientSecret) {
    return (
      <div style={{ color: "var(--muted)", fontSize: 14 }}>
        Kreiram naplatu...
      </div>
    );
  }

  return (
    <Elements stripe={stripePromise} options={options}>
      <Inner orderId={orderId} onClose={onClose} pushToast={pushToast} />
    </Elements>
  );
}
