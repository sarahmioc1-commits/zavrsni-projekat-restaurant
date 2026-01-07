import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Modal from "../Modal.jsx";
import { ordersApi } from "../../../api/ordersApi";

const STATUS_LABELS = {
  received: "novo",
  preparing: "u pripremi",
  on_the_way: "spremno",
  delivered: "isporučeno",
  cancelled: "otkazano",
};

const STATUSES = Object.keys(STATUS_LABELS);
const CAN_DELETE_STATUSES = ["delivered", "cancelled"];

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

export default function AdminOrders() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const closeToAdmin = () => {
    navigate("/admin");
  };

  const loadOrders = async () => {
    try {
      setLoading(true);
      const data = await ordersApi.list();
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Greška pri učitavanju narudžbi", err);
      alert(err?.message || "Greška pri učitavanju narudžbi.");
    } finally {
      setLoading(false);
    }
  };

  const changeStatus = async (orderId, status) => {
    try {
      await ordersApi.updateStatus(orderId, status);
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? { ...o, status } : o))
      );
    } catch (err) {
      console.error("Greška pri promjeni statusa", err);
      alert(err?.message || "Greška pri promjeni statusa.");
    }
  };

  const deleteOrder = async (order) => {
    const canDelete = CAN_DELETE_STATUSES.includes(order.status);
    if (!canDelete) {
      alert("Brisanje je dozvoljeno samo za isporučene ili otkazane narudžbe.");
      return;
    }

    const ok = window.confirm("Da li ste sigurni da želite obrisati ovu narudžbu?");
    if (!ok) return;

    try {
      setDeletingId(order._id);
      await ordersApi.delete(order._id);
      setOrders((prev) => prev.filter((o) => o._id !== order._id));
    } catch (err) {
      console.error("Greška pri brisanju narudžbe", err);
      alert(err?.message || "Greška pri brisanju narudžbe.");
    } finally {
      setDeletingId(null);
    }
  };

  useEffect(() => {
    loadOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Modal
      title="Admin – Narudžbe"
      subtitle="Klik na ✕ vraća na Admin."
      onClose={closeToAdmin}
    >
      <div style={{ maxHeight: "75vh", overflowY: "auto", paddingRight: 8 }}>
        {loading && <p>Učitavanje...</p>}

        {!loading && orders.length === 0 && <p>Nema narudžbi.</p>}

        {!loading &&
          orders.map((order) => {
            const canDelete = CAN_DELETE_STATUSES.includes(order.status);
            const isDeleting = deletingId === order._id;

            return (
              <div
                key={order._id}
                style={{
                  border: "1px solid #2a2a2a",
                  borderRadius: 10,
                  padding: 12,
                  marginBottom: 12,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                  <strong>{order.customer?.name || "—"}</strong>
                  <span>{fmtMoney(order.total)}</span>
                </div>

                <div style={{ fontSize: 13, opacity: 0.8 }}>
                  {order.customer?.phone || "—"}
                  {order.customer?.address ? ` · ${order.customer.address}` : ""}
                </div>

                <ul style={{ marginTop: 10, paddingLeft: 18 }}>
                  {order.items?.map((item, i) => (
                    <li key={i} style={{ marginBottom: 8 }}>
                      <div>
                        {item.qty}× {item.name}
                      </div>

                      {renderAddons(item.addons)}

                      {item.note ? (
                        <div style={{ fontSize: 13, opacity: 0.9, marginTop: 4 }}>
                          Napomena: {item.note}
                        </div>
                      ) : null}
                    </li>
                  ))}
                </ul>

                <div style={{ marginTop: 10, display: "flex", gap: 10 }}>
                  <select
                    value={order.status}
                    onChange={(e) => changeStatus(order._id, e.target.value)}
                    style={{
                      flex: 1,
                      padding: "10px 12px",
                      borderRadius: 10,
                      background: "#111",
                      color: "#fff",
                      border: "1px solid #2a2a2a",
                    }}
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {STATUS_LABELS[s]}
                      </option>
                    ))}
                  </select>

                  <button
                    className="btn"
                    onClick={() => deleteOrder(order)}
                    disabled={!canDelete || isDeleting}
                    title={
                      canDelete
                        ? "Obriši narudžbu"
                        : "Možeš obrisati samo isporučene ili otkazane narudžbe"
                    }
                    style={{
                      background: "#2a0f0f",
                      borderColor: "#552222",
                      whiteSpace: "nowrap",
                      opacity: canDelete ? 1 : 0.5,
                      cursor: canDelete ? "pointer" : "not-allowed",
                    }}
                  >
                    {isDeleting ? "Brišem..." : "Obriši"}
                  </button>
                </div>
              </div>
            );
          })}
      </div>
    </Modal>
  );
}
