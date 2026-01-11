import { useEffect, useMemo, useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  PaymentElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";
import { paymentsApi } from "../../../api/paymentsApi.js";
import "./StripeCheckoutModal.css";

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

function Inner({ orderId, onClose, onCancel, pushToast, onPaid }) {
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
        throw new Error(error.message || "Placanje nije uspjelo.");
      }

      if (paymentIntent?.status !== "succeeded") {
        throw new Error("Placanje nije uspjelo. Narudzba nije naplacena.");
      }

      await paymentsApi.confirm({
        orderId,
        paymentIntentId: paymentIntent.id,
      });

      pushToast?.("success", "Narudzba je uspjesno placena.");
      onPaid?.();
      onClose?.();
    } catch (e) {
      pushToast?.("error", e?.message || "Placanje nije uspjelo. Narudzba nije naplacena.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="payCard">
      <div className="payIntro">Enter your card details and confirm payment.</div>

      <div className="payElement">
        <PaymentElement />
      </div>

      <div className="payActions">
        <button className="btn" onClick={onCancel} disabled={submitting}>
          Close
        </button>
        <button
          className="btn btn--primary payBtn"
          onClick={pay}
          disabled={!stripe || !elements || submitting}
        >
          {submitting ? "Paying..." : "Pay"}
        </button>
      </div>
    </div>
  );
}

export default function StripeCheckoutModal({
  orderId,
  open,
  onClose,
  onCancel,
  onPaid,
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
        pushToast?.("error", e?.message || "Greska pri kreiranju naplate.");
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
    return <div className="payLoading">Kreiram naplatu...</div>;
  }

  return (
    <Elements stripe={stripePromise} options={options}>
      <Inner
        orderId={orderId}
        onClose={onClose}
        onCancel={onCancel}
        onPaid={onPaid}
        pushToast={pushToast}
      />
    </Elements>
  );
}
