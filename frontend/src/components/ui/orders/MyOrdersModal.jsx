import { useEffect, useRef, useState } from "react";
import Modal from "../Modal.jsx";
import { ordersApi } from "../../../api/ordersApi.js";
import "./MyOrdersModal.css";

const STATUS_LABEL = {
  received: "Received",
  preparing: "Preparing",
  on_the_way: "On the way",
  delivered: "Delivered",
  cancelled: "Cancelled",
  NEW: "New",
};

const fmtMoney = (n) => `${Number(n || 0).toFixed(2)} KM`;

const renderAddons = (addons) => {
  if (!Array.isArray(addons) || addons.length === 0) return null;
  return (
    <div className="orderAddons">
      Add-ons:{" "}
      {addons
        .map((a) => `${a.name} (+${Number(a.price || 0).toFixed(2)} KM)`)
        .join(", ")}
    </div>
  );
};

const isPaidOrder = (order) => {
  if (!order) return false;
  if (order.paymentMethod === "COD") return true;

  return (
    order.isPaid === true ||
    order.paymentStatus === "PAID" ||
    order.payment?.status === "succeeded"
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
      const list = Array.isArray(data) ? data : [];
      setOrders(list.filter((order) => isPaidOrder(order)));
      unauthHandledRef.current = false;
    } catch (e) {
      if (isUnauthorized(e)) {
        if (!unauthHandledRef.current) {
          unauthHandledRef.current = true;
          onClose?.();
        }
        return;
      }

      pushToast?.("error", e?.message || "Error loading orders.");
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
    <Modal onClose={onClose}>
      <div className="myorders-card">
        <div className="myorders-header">
          <h2 className="myorders-title">My Orders</h2>
          <p className="myorders-subtitle">Status updates automatically.</p>
        </div>

        {loading && <p className="myorders-muted">Loading...</p>}

        {!loading && orders.length === 0 && (
          <div className="myorders-empty">
            <div className="myorders-empty__title">No paid orders yet.</div>
            <div className="myorders-empty__text">
              Orders appear after successful card payment or when placed with cash on delivery.
            </div>
          </div>
        )}

        {!loading && orders.length > 0 && (
          <div className="myorders-list">
            {orders.map((o) => {
              const statusKey = String(o.status || "received").toLowerCase();

              return (
                <div key={o._id} className="myorders-item">
                  <div className="myorders-row">
                    <div className="myorders-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" role="img" aria-hidden="true">
                        <path
                          d="M7 4.5 12 2l5 2.5v5.5L12 12 7 10z"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                        />
                        <path
                          d="M7 4.5v5.5l5 2.5V7z"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                        />
                        <path
                          d="M12 7v5.5l5-2.5V4.5z"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                        />
                      </svg>
                    </div>

                    <div className="myorders-summary">
                      <div className="myorders-date">
                        {new Date(o.createdAt).toLocaleString()}
                      </div>
                      <div className="myorders-total-line">
                        Total: <span className="myorders-total">{fmtMoney(o.total)}</span>
                      </div>
                    </div>

                    <span className={`myorders-status myorders-status--${statusKey}`}>
                      {STATUS_LABEL[o.status] || o.status}
                    </span>
                  </div>

                  <div className="myorders-divider" />

                  <ul className="myorders-items">
                    {o.items?.map((it, i) => (
                      <li key={i} className="myorders-item-row">
                        <div>
                          {it.qty}x {it.name}
                        </div>

                        {renderAddons(it.addons)}

                        {it.note ? (
                          <div className="myorders-note">Note: {it.note}</div>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Modal>
  );
}
