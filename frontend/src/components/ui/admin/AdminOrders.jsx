import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ordersApi } from "../../../api/ordersApi";
import "../../../styles/adminLayout.css";
import "./AdminOrders.css";

const STATUS_LABELS = {
  received: "new",
  preparing: "preparing",
  on_the_way: "ready",
  delivered: "completed",
  cancelled: "cancelled",
};

const STATUSES = Object.keys(STATUS_LABELS);
const CAN_DELETE_STATUSES = ["delivered", "cancelled"];

const fmtMoney = (n) => `${Number(n || 0).toFixed(2)} KM`;

const fmtTime = (value) => {
  if (!value) return "N/A";
  try {
    return new Date(value).toLocaleString();
  } catch {
    return "N/A";
  }
};

const itemsSummary = (items) => {
  if (!Array.isArray(items) || items.length === 0) return "No items";
  return items
    .map((i) => `${i.qty || 1}x ${i.name}`)
    .slice(0, 2)
    .join(", ");
};

const statusTone = (status) => {
  if (status === "delivered") return "ok";
  if (status === "preparing") return "warn";
  if (status === "on_the_way") return "info";
  if (status === "cancelled") return "danger";
  return "info";
};

export default function AdminOrders() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const loadOrders = async () => {
    try {
      setLoading(true);
      const data = await ordersApi.list();
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Order load error", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const changeStatus = async (orderId, status) => {
    try {
      await ordersApi.updateStatus(orderId, status);
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? { ...o, status } : o))
      );
    } catch (err) {
      console.error("Status update error", err);
    }
  };

  const deleteOrder = async (order) => {
    const canDelete = CAN_DELETE_STATUSES.includes(order.status);
    if (!canDelete) return;

    const ok = window.confirm("Delete this order?");
    if (!ok) return;

    try {
      setDeletingId(order._id);
      await ordersApi.delete(order._id);
      setOrders((prev) => prev.filter((o) => o._id !== order._id));
    } catch (err) {
      console.error("Delete error", err);
    } finally {
      setDeletingId(null);
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((o) => {
      const statusOk = statusFilter === "all" || o.status === statusFilter;
      if (!statusOk) return false;
      if (!q) return true;
      const hay = [
        o._id,
        o.customer?.name,
        o.customer?.phone,
        o.customer?.address,
        ...(o.items || []).map((i) => i.name),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [orders, query, statusFilter]);

  return (
    <div className="adminPage adminOrdersPage">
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
            <button
              className="adminNav__item"
              type="button"
              onClick={() => navigate("/admin")}
            >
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
            <button className="adminNav__item is-active" type="button">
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
          <div className="adminOrdersShell">
            <div className="adminOrdersHeader">
              <div>
                <h1>Orders</h1>
                <p>Orders management</p>
              </div>
              <div className="adminOrdersHeader__actions">
                <button
                  className="btn adminBtn"
                  onClick={loadOrders}
                  disabled={loading}
                >
                  Refresh
                </button>
              </div>
            </div>

            <div className="adminOrdersCard">
              <div className="adminOrdersTools">
                <label className="adminSearch">
                  <span className="adminSearch__icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <path
                        d="M21 21l-4.3-4.3m1.8-4.2a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                  <input
                    type="text"
                    placeholder="Search orders..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </label>
                <div className="adminFilter">
                  <span className="adminFilter__icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <path
                        d="M4 5h16l-6 7v5l-4 2v-7L4 5Z"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="all">All</option>
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {STATUS_LABELS[s]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="adminOrdersTable">
                <div className="adminOrdersRow adminOrdersRow--head">
                  <div>Order ID</div>
                  <div>Customer</div>
                  <div>Items</div>
                  <div>Total</div>
                  <div>Status</div>
                  <div>Time</div>
                  <div>Action</div>
                </div>

                {loading && (
                  <div className="adminOrdersEmpty">Loading...</div>
                )}
                {!loading && filtered.length === 0 && (
                  <div className="adminOrdersEmpty">No orders.</div>
                )}

                {!loading &&
                  filtered.map((order) => {
                    const canDelete = CAN_DELETE_STATUSES.includes(order.status);
                    const isDeleting = deletingId === order._id;
                    return (
                      <div className="adminOrdersRow" key={order._id}>
                        <div className="adminOrdersId">
                          #{String(order._id || "").slice(-4)}
                        </div>
                    <div className="adminOrdersCustomer">
                      {order.customer?.name || "Unknown"}
                      {order.customer?.phone ? ` • ${order.customer.phone}` : ""}
                    </div>
                        <div className="adminOrdersItems">
                          {itemsSummary(order.items)}
                        </div>
                        <div className="adminOrdersTotal">
                          {fmtMoney(order.total)}
                        </div>
                        <div>
                          <div
                            className={`adminBadge adminBadge--${statusTone(
                              order.status
                            )}`}
                          >
                            {STATUS_LABELS[order.status] || "new"}
                          </div>
                          <select
                            className="adminStatusSelect"
                            value={order.status}
                            onChange={(e) =>
                              changeStatus(order._id, e.target.value)
                            }
                          >
                            {STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {STATUS_LABELS[s]}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="adminOrdersTime">
                          {fmtTime(order.createdAt)}
                        </div>
                        <div>
                          <button
                            className="adminActionBtn"
                            onClick={() => deleteOrder(order)}
                            disabled={!canDelete || isDeleting}
                            title={
                              canDelete
                                ? "Delete order"
                                : "Only completed or cancelled orders"
                            }
                          >
                            {isDeleting ? "..." : "Delete"}
                          </button>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
