import { useMemo, useState } from "react";
import "./Cart.css";
import { ordersApi } from "../../api/ordersApi";

export default function Cart({
  cart,
  setCart,
  onClose,
  onRequestClose,
  pushToast,
  onOpenLogin,
  onGoMenu,
  onStartCardPayment, // NOVO
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  const [type, setType] = useState("DELIVERY");
  const [address, setAddress] = useState("");

  const [paymentMethod, setPaymentMethod] = useState("COD"); // COD / CARD
  const [submitting, setSubmitting] = useState(false);

  const calcItemUnit = (i) => {
    const addonsSum = Array.isArray(i.addons)
      ? i.addons.reduce((s, a) => s + Number(a.price || 0), 0)
      : 0;
    return Number(i.price || 0) + addonsSum;
  };

  const total = useMemo(() => {
    return cart.reduce((sum, i) => {
      const unit = calcItemUnit(i);
      return sum + unit * Number(i.qty || 0);
    }, 0);
  }, [cart]);

  const inc = (id) => {
    setCart((prev) =>
      prev.map((x) => (x._id === id ? { ...x, qty: x.qty + 1 } : x))
    );
  };

  const dec = (id) => {
    setCart((prev) =>
      prev
        .map((x) => (x._id === id ? { ...x, qty: Math.max(1, x.qty - 1) } : x))
        .filter((x) => x.qty > 0)
    );
  };

  const remove = (id) => setCart((prev) => prev.filter((x) => x._id !== id));

  const canSubmit =
    cart.length > 0 &&
    name.trim().length >= 2 &&
    phone.trim().length >= 6 &&
    (type === "PICKUP" || address.trim().length >= 5);

  const submit = async () => {
    if (!canSubmit || submitting) return;

    const token = localStorage.getItem("token");
    if (!token) {
      pushToast?.("info", "Please log in before placing an order.");
      onOpenLogin?.();
      return;
    }

    try {
      setSubmitting(true);

      const finalPaymentMethod = type === "PICKUP" ? "COD" : paymentMethod;

      const payload = {
        customer: {
          name: name.trim(),
          phone: phone.trim(),
          address: type === "DELIVERY" ? address.trim() : "",
        },
        type,
        items: cart.map((i) => ({
          menuItemId: i._id,
          name: i.name,
          price: Number(i.price || 0),
          qty: Number(i.qty || 1),
          addons: Array.isArray(i.addons)
            ? i.addons.map((a) => ({
                name: a.name,
                price: Number(a.price || 0),
              }))
            : [],
          note: i.note || "",
        })),

        paymentMethod: finalPaymentMethod, // COD | CARD
        total: Number(total.toFixed(2)),
      };

      const created = await ordersApi.create(payload);

      setCart([]);
      setName("");
      setPhone("");
      setType("DELIVERY");
      setAddress("");
      setPaymentMethod("COD");

      if (finalPaymentMethod === "CARD") {
        onStartCardPayment?.(created?._id || created?.id);
        onClose?.();
        return;
      }

      pushToast?.("success", "Order submitted.");
      onClose?.();
    } catch (e) {
      pushToast?.("error", e?.message || "Error submitting the order.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="cartCard">
      {cart.length === 0 ? (
        <div className="cartEmpty">
          <div className="cartEmpty__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path
                d="M6 7h12l1 14H5L6 7Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M9 7a3 3 0 0 1 6 0"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div className="cartEmpty__title">Your cart is empty</div>
          <div className="cartEmpty__text">
            Add your favorite dishes to the cart and finish your order.
          </div>
          <button className="btn btn--primary cartEmpty__btn" onClick={onGoMenu || onClose}>
            View menu
          </button>
        </div>
      ) : (
        <>
          {cart.map((i) => {
            const unit = calcItemUnit(i);
            const line = unit * Number(i.qty || 0);

            return (
              <div key={i._id + "|" + (i.note || "")} className="cartRow">
                <div className="cartLeft">
                  <div className="cartName">{i.name}</div>

                  <div className="cartMeta">
                    {unit.toFixed(2)} KM (po kom) - {line.toFixed(2)} KM
                  </div>

                  {Array.isArray(i.addons) && i.addons.length > 0 ? (
                    <div className="cartMeta" style={{ marginTop: 6 }}>
                      Add-ons:{" "}
                      {i.addons
                        .map(
                          (a) =>
                            `${a.name} (+${Number(a.price || 0).toFixed(2)} KM)`
                        )
                        .join(", ")}
                    </div>
                  ) : null}

                  {i.note ? (
                    <div className="cartMeta" style={{ marginTop: 6 }}>
                      Note: {i.note}
                    </div>
                  ) : null}

                  <button
                    className="btn"
                    onClick={() => remove(i._id)}
                    style={{ width: "fit-content", marginTop: 8 }}
                  >
                    Remove
                  </button>
                </div>

                <div className="qty">
                  <button className="qtyBtn" onClick={() => dec(i._id)}>
                    -
                  </button>
                  <div className="qtyVal">{i.qty}</div>
                  <button className="qtyBtn" onClick={() => inc(i._id)}>
                    +
                  </button>
                </div>
              </div>
            );
          })}

          <div className="total">
            <div>Total</div>
            <div>{total.toFixed(2)} KM</div>
          </div>

          <div className="sectionTitle">Order details</div>

          <div className="formGrid2">
            <input
              className="input"
              placeholder="Full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <input
              className="input"
              placeholder="Phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <div className="sectionTitle">Delivery method</div>
          <div className="radioRow">
            <label>
              <input
                type="radio"
                checked={type === "DELIVERY"}
                onChange={() => setType("DELIVERY")}
              />{" "}
              Delivery
            </label>
            <label>
              <input
                type="radio"
                checked={type === "PICKUP"}
                onChange={() => {
                  setType("PICKUP");
                  setPaymentMethod("COD");
                }}
              />{" "}
              Pickup
            </label>
          </div>

          {type === "DELIVERY" && (
            <div className="stack">
              <input
                className="input"
                placeholder="Delivery address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>
          )}

          <div className="sectionTitle">Payment</div>
          {type === "PICKUP" ? (
            <div className="cartNotice">
              Payment will be made at the restaurant.
            </div>
          ) : (
            <div className="radioRow">
              <label>
                <input
                  type="radio"
                  checked={paymentMethod === "COD"}
                  onChange={() => setPaymentMethod("COD")}
                />{" "}
                Cash on delivery (when the courier arrives)
              </label>
              <label>
                <input
                  type="radio"
                  checked={paymentMethod === "CARD"}
                  onChange={() => setPaymentMethod("CARD")}
                />{" "}
                Card (online)
              </label>
            </div>
          )}

          <div className="actions">
            <button
              className="btn"
              onClick={onRequestClose || onClose}
              disabled={submitting}
            >
              Close
            </button>
            <button
              className="btn btn--primary cartSubmit"
              disabled={!canSubmit || submitting}
              onClick={submit}
            >
              {submitting ? "Submitting..." : "Place order"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
