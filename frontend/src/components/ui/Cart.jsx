import { useMemo, useState } from "react";
import "./Cart.css";
import { ordersApi } from "../../api/ordersApi";

export default function Cart({
  cart,
  setCart,
  onClose,
  pushToast,
  onOpenLogin,
  onStartCardPayment, // ✅ NOVO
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
      pushToast?.("info", "Prijavi se prije slanja narudžbe.");
      onOpenLogin?.();
      return;
    }

    try {
      setSubmitting(true);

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

        paymentMethod, // ✅ COD | CARD
        total: Number(total.toFixed(2)),
      };

      const created = await ordersApi.create(payload);

      if (paymentMethod === "CARD") {
        pushToast?.("success", "Narudžba kreirana. Otvaram plaćanje karticom...");
        onStartCardPayment?.(created?._id || created?.id);
        return;
      }

      pushToast?.("success", "Narudžba je poslana.");
      setCart([]);

      setName("");
      setPhone("");
      setType("DELIVERY");
      setAddress("");
      setPaymentMethod("COD");

      onClose?.();
    } catch (e) {
      pushToast?.("error", e?.message || "Greška pri slanju narudžbe.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {cart.length === 0 ? (
        <div style={{ color: "var(--muted)", fontSize: 14 }}>Korpa je prazna.</div>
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
                    {unit.toFixed(2)} KM (po kom) · {line.toFixed(2)} KM
                  </div>

                  {Array.isArray(i.addons) && i.addons.length > 0 ? (
                    <div className="cartMeta" style={{ marginTop: 6 }}>
                      Prilozi:{" "}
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
                      Napomena: {i.note}
                    </div>
                  ) : null}

                  <button
                    className="btn"
                    onClick={() => remove(i._id)}
                    style={{ width: "fit-content", marginTop: 8 }}
                  >
                    Ukloni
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
            <div>Ukupno</div>
            <div>{total.toFixed(2)} KM</div>
          </div>

          <div className="sectionTitle">Podaci za narudžbu</div>

          <div className="formGrid2">
            <input
              className="input"
              placeholder="Ime i prezime"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <input
              className="input"
              placeholder="Telefon"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <div className="sectionTitle">Način preuzimanja</div>
          <div className="radioRow">
            <label>
              <input
                type="radio"
                checked={type === "DELIVERY"}
                onChange={() => setType("DELIVERY")}
              />{" "}
              Dostava
            </label>
            <label>
              <input
                type="radio"
                checked={type === "PICKUP"}
                onChange={() => setType("PICKUP")}
              />{" "}
              Preuzimanje
            </label>
          </div>

          {type === "DELIVERY" && (
            <div className="stack">
              <input
                className="input"
                placeholder="Adresa dostave"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>
          )}

          <div className="sectionTitle">Plaćanje</div>
          <div className="radioRow">
            <label>
              <input
                type="radio"
                checked={paymentMethod === "COD"}
                onChange={() => setPaymentMethod("COD")}
              />{" "}
              Pouzećem (kad dostavljač dođe)
            </label>
            <label>
              <input
                type="radio"
                checked={paymentMethod === "CARD"}
                onChange={() => setPaymentMethod("CARD")}
              />{" "}
              Karticom (online)
            </label>
          </div>

          <div className="actions">
            <button className="btn" onClick={onClose} disabled={submitting}>
              Zatvori
            </button>
            <button
              className="btn btn--primary"
              disabled={!canSubmit || submitting}
              onClick={submit}
            >
              {submitting ? "Slanje..." : "Pošalji narudžbu"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
