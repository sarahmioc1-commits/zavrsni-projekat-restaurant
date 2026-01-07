import { useEffect, useRef, useState } from "react";
import Modal from "../Modal.jsx";
import { ordersApi } from "../../../api/ordersApi.js";

const STATUS_LABEL = {
  received: "Primljeno",
  preparing: "U pripremi",
  on_the_way: "Na putu",
  delivered: "Isporučeno",
  cancelled: "Otkazano",
  NEW: "Nova",
};

const fmtMoney = (n) => `${Number(n || 0).toFixed(2)} KM`;

const renderAddons = (addons) => {
  if (!Array.isArray(addons) || addons.length === 0) return null;
  return (
    <div style={{ fontSize: 13, opacity: 0.9, marginTop: 4 }}>
      Prilozi:{" "}
      {addons
        .map((a) => `${a.name} (+${Number(a.price || 0).toFixed(2)} KM)`)
        .join(", ")}
    </div>
  );
};

export default function MyOrdersModal({ open, onClose, pushToast }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  const unauthHandledRef = useRef(false);

  const isUnauthorized = (e) => {
    const msg = (e?.message || "").toLowerCase();
    const status = e?.status || e?.response?.status;
    return status === 401 || msg.includes("niste prijavljeni") || msg.includes("unauthorized");
  };

  const load = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const data = await ordersApi.my();
      setOrders(Array.isArray(data) ? data : []);
      unauthHandledRef.current = false;
    } catch (e) {
      if (isUnauthorized(e)) {
        if (!unauthHandledRef.current) {
          unauthHandledRef.current = true;
          onClose?.();
        }
        return;
      }

      pushToast?.("error", e?.message || "Greška pri učitavanju narudžbi.");
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    if (!open) return;

    load();

    const id = setInterval(() => load(true), 5000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open) return null;

  return (
    <Modal title="Moje narudžbe" subtitle="Status se osvježava automatski." onClose={onClose}>
      {loading && <p>Učitavanje...</p>}

      {!loading && orders.length === 0 && (
        <p style={{ color: "var(--muted)" }}>Još nema narudžbi.</p>
      )}

      {!loading &&
        orders.map((o) => (
          <div
            key={o._id}
            style={{
              border: "1px solid #2a2a2a",
              borderRadius: 10,
              padding: 12,
              marginBottom: 12,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
              <strong>{STATUS_LABEL[o.status] || o.status}</strong>
              <span>{fmtMoney(o.total)}</span>
            </div>

            <div style={{ fontSize: 13, opacity: 0.8, marginTop: 4 }}>
              {new Date(o.createdAt).toLocaleString()}
            </div>

            <ul style={{ marginTop: 10, paddingLeft: 18 }}>
              {o.items?.map((it, i) => (
                <li key={i} style={{ marginBottom: 8 }}>
                  <div>
                    {it.qty}× {it.name}
                  </div>

                  {renderAddons(it.addons)}

                  {it.note ? (
                    <div style={{ fontSize: 13, opacity: 0.9, marginTop: 4 }}>
                      Napomena: {it.note}
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        ))}
    </Modal>
  );
}
