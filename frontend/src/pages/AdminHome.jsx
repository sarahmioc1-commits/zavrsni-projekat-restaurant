import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ordersApi } from "../api/ordersApi";
import { reservationsApi } from "../api/reservationsApi";
import "../styles/adminLayout.css";
import "./AdminHome.css";

const ORDER_STATUS_LABELS = {
  received: "new",
  preparing: "preparing",
  on_the_way: "ready",
  delivered: "completed",
  cancelled: "cancelled",
};

const RES_STATUS_LABELS = {
  pending: "new",
  confirmed: "confirmed",
  rejected: "rejected",
  cancelled: "cancelled",
};

const statusTone = (status) => {
  if (status === "delivered" || status === "confirmed") return "ok";
  if (status === "preparing") return "warn";
  if (status === "on_the_way") return "info";
  if (status === "rejected" || status === "cancelled") return "danger";
  return "info";
};

const fmtMoney = (n) => `${Number(n || 0).toFixed(2)} KM`;

const fmtDateTime = (value) => {
  if (!value) return "N/A";
  try {
    return new Date(value).toLocaleString();
  } catch {
    return "N/A";
  }
};

const orderItemsText = (items) => {
  if (!Array.isArray(items) || items.length === 0) return "No items";
  return items
    .slice(0, 2)
    .map((i) => `${i.qty || 1}x ${i.name}`)
    .join(", ");
};

export default function AdminHome() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      const [ordersData, reservationsData] = await Promise.all([
        ordersApi.list(),
        reservationsApi.list(),
      ]);
      setOrders(Array.isArray(ordersData) ? ordersData : []);
      setReservations(Array.isArray(reservationsData) ? reservationsData : []);
    } catch (e) {
      console.error("Admin load error", e);
      setOrders([]);
      setReservations([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const recentOrders = useMemo(() => {
    return [...orders]
      .sort(
        (a, b) =>
          new Date(b.createdAt || 0).getTime() -
          new Date(a.createdAt || 0).getTime()
      )
      .slice(0, 4);
  }, [orders]);

  const recentReservations = useMemo(() => {
    return [...reservations]
      .sort(
        (a, b) =>
          new Date(b.dateTime || 0).getTime() -
          new Date(a.dateTime || 0).getTime()
      )
      .slice(0, 4);
  }, [reservations]);

  return (
    <div className="adminPage adminDashboard">
      <div className="adminShell">
        <aside className="adminSidebar">
          <div className="adminSidebar__brand">
            <div className="adminBrand adminBrand--sidebar">
              <span className="adminBrand__icon" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path
                    d="M7 3v7M10 3v7M13 3v7M7 10c0 2.5 2 4 5 4v7M17 3v8"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <div>
                <div className="adminBrand__text">Admin</div>
                <div className="adminBrand__sub">Admin Panel</div>
              </div>
            </div>
          </div>

          <nav className="adminNav">
            <button className="adminNav__item is-active" type="button">
              <span className="adminNav__icon" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path
                    d="M4 13h7V4H4v9Zm9 7h7V11h-7v9ZM13 4v5h7V4h-7ZM4 20h7v-5H4v5Z"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              Dashboard
            </button>
            <button
              className="adminNav__item"
              type="button"
              onClick={() => navigate("/admin/orders")}
            >
              <span className="adminNav__icon" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path
                    d="M7 7h10M7 12h10M7 17h6M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              Orders
            </button>
            <button
              className="adminNav__item"
              type="button"
              onClick={() => navigate("/admin/reservations")}
            >
              <span className="adminNav__icon" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path
                    d="M7 3v4M17 3v4M4 8h16M6 12h4m-4 4h8M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              Reservations
            </button>
          </nav>
        </aside>

        <main className="adminMain">
          <div className="adminHeader">
            <div>
              <h1>Dashboard</h1>
              <p>Restaurant activity overview</p>
            </div>
            <button className="btn adminBtn" onClick={load} disabled={loading}>
              Refresh
            </button>
          </div>

          <section className="adminStats">
            <div className="adminStat adminCard">
              <div className="adminStat__top">
                <span className="adminStat__icon adminStat__icon--orders">
                  <svg viewBox="0 0 24 24">
                    <path
                      d="M6 7h12l1 13H5L6 7ZM9 7a3 3 0 0 1 6 0"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </div>
              <div className="adminStat__value">{orders.length}</div>
              <div className="adminStat__label">Orders</div>
            </div>

            <div className="adminStat adminCard">
              <div className="adminStat__top">
                <span className="adminStat__icon adminStat__icon--reservations">
                  <svg viewBox="0 0 24 24">
                    <path
                      d="M7 3v4M17 3v4M4 8h16M6 12h4m-4 4h8M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </div>
              <div className="adminStat__value">{reservations.length}</div>
              <div className="adminStat__label">Reservations</div>
            </div>
          </section>

          <section className="adminPanels">
            <div className="adminPanel adminCard">
              <div className="adminPanel__header">
                <h2>Recent Orders</h2>
                <button
                  className="adminLink"
                  onClick={() => navigate("/admin/orders")}
                >
                  View all
                </button>
              </div>

              {loading && <div className="adminEmpty">Loading...</div>}
              {!loading && recentOrders.length === 0 && (
                <div className="adminEmpty">No orders.</div>
              )}
              {!loading &&
                recentOrders.map((order) => (
                  <div className="adminItem" key={order._id}>
                    <div>
                      <div className="adminItem__title">
                        <span className="adminItem__id">
                          #{String(order._id || "").slice(-4)}
                        </span>
                        <span>
                          {order.customer?.name || "Unknown"}
                          {order.customer?.phone
                            ? ` - ${order.customer.phone}`
                            : ""}
                        </span>
                      </div>
                      <div className="adminItem__meta">
                        {orderItemsText(order.items)}
                      </div>
                      <span
                        className={`adminBadge adminBadge--${statusTone(
                          order.status
                        )}`}
                      >
                        {ORDER_STATUS_LABELS[order.status] || "new"}
                      </span>
                    </div>
                    <div className="adminItem__right">
                      <div className="adminItem__price">
                        {fmtMoney(order.total)}
                      </div>
                      <div className="adminItem__time">
                        {fmtDateTime(order.createdAt)}
                      </div>
                    </div>
                  </div>
                ))}
            </div>

            <div className="adminPanel adminCard">
              <div className="adminPanel__header">
                <h2>Recent Reservations</h2>
                <button
                  className="adminLink"
                  onClick={() => navigate("/admin/reservations")}
                >
                  View all
                </button>
              </div>

              {loading && <div className="adminEmpty">Loading...</div>}
              {!loading && recentReservations.length === 0 && (
                <div className="adminEmpty">No reservations.</div>
              )}
              {!loading &&
                recentReservations.map((res) => (
                  <div className="adminItem" key={res._id}>
                    <div>
                      <div className="adminItem__title">
                        <span>{res.name || "Unknown"}</span>
                      </div>
                      <div className="adminItem__meta">
                        {fmtDateTime(res.dateTime)} -{" "}
                        {res.guests ? `${res.guests} guests` : "N/A"}
                      </div>
                      <span
                        className={`adminBadge adminBadge--${statusTone(
                          res.status
                        )}`}
                      >
                        {RES_STATUS_LABELS[res.status] || "new"}
                      </span>
                    </div>
                    <div className="adminItem__right">
                      <div className="adminItem__price">
                        {res.phone || "N/A"}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
