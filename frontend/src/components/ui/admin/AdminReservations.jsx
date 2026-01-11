import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { reservationsApi } from "../../../api/reservationsApi.js";
import "../../../styles/adminLayout.css";
import "./AdminReservations.css";

const STATUS_LABELS = {
  pending: "pending",
  confirmed: "confirmed",
  rejected: "rejected",
  cancelled: "cancelled",
};

const STATUSES = Object.keys(STATUS_LABELS);

const fmtTime = (value) => {
  if (!value) return "N/A";
  try {
    return new Date(value).toLocaleString();
  } catch {
    return "N/A";
  }
};

const statusTone = (status) => {
  if (status === "confirmed") return "ok";
  if (status === "pending") return "info";
  if (status === "rejected" || status === "cancelled") return "danger";
  return "info";
};

export default function AdminReservations() {
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [changingId, setChangingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const load = async () => {
    try {
      setLoading(true);
      const data = await reservationsApi.list();
      setItems(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error("Reservations load error", e);
    } finally {
      setLoading(false);
    }
  };

  const changeStatus = async (id, status) => {
    try {
      setChangingId(id);
      const updated = await reservationsApi.updateStatus(id, status);
      setItems((prev) => prev.map((r) => (r._id === id ? updated : r)));
    } catch (e) {
      console.error("Status update error", e);
    } finally {
      setChangingId(null);
    }
  };

  const deleteReservation = async (id) => {
    const ok = window.confirm("Delete this reservation?");
    if (!ok) return;

    try {
      setDeletingId(id);
      await reservationsApi.delete(id);
      setItems((prev) => prev.filter((r) => r._id !== id));
    } catch (e) {
      console.error("Delete error", e);
    } finally {
      setDeletingId(null);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((r) => {
      const statusOk = statusFilter === "all" || r.status === statusFilter;
      if (!statusOk) return false;
      if (!q) return true;
      const hay = [
        r._id,
        r.name,
        r.phone,
        r.note,
        r.guests,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [items, query, statusFilter]);

  return (
    <div className="adminPage adminReservationsPage">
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
            <button className="adminNav__item is-active" type="button">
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
          <div className="adminReservationsShell">
            <div className="adminReservationsHeader">
              <div>
                <h1>Reservations</h1>
                <p>Reservations management</p>
              </div>
              <div className="adminReservationsHeader__actions">
                <button
                  className="btn adminBtn"
                  onClick={load}
                  disabled={loading}
                >
                  Refresh
                </button>
              </div>
            </div>

            <div className="adminReservationsCard">
              <div className="adminReservationsTools">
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
                    placeholder="Search reservations..."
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

              <div className="adminReservationsTable">
                <div className="adminReservationsRow adminReservationsRow--head">
                  <div>Reservation ID</div>
                  <div>Guest</div>
                  <div>Details</div>
                  <div>Status</div>
                  <div>Time</div>
                  <div>Action</div>
                </div>

                {loading && (
                  <div className="adminReservationsEmpty">Loading...</div>
                )}
                {!loading && filtered.length === 0 && (
                  <div className="adminReservationsEmpty">No reservations.</div>
                )}

                {!loading &&
                  filtered.map((r) => {
                    const isDeleting = deletingId === r._id;
                    return (
                      <div className="adminReservationsRow" key={r._id}>
                        <div className="adminReservationsId">
                          #{String(r._id || "").slice(-4)}
                        </div>
                        <div className="adminReservationsGuest">
                          {r.name || "Unknown"}
                        </div>
                        <div className="adminReservationsDetails">
                          {r.phone || "N/A"} •{" "}
                          {r.guests ? `${r.guests} guests` : "N/A"}
                        </div>
                        <div>
                          <div
                            className={`adminBadge adminBadge--${statusTone(
                              r.status
                            )}`}
                          >
                            {STATUS_LABELS[r.status] || "pending"}
                          </div>
                          <select
                            className="adminStatusSelect"
                            value={r.status || "pending"}
                            disabled={changingId === r._id}
                            onChange={(e) =>
                              changeStatus(r._id, e.target.value)
                            }
                          >
                            {STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {STATUS_LABELS[s]}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="adminReservationsTime">
                          {fmtTime(r.dateTime)}
                        </div>
                        <div>
                          <button
                            className="adminActionBtn"
                            onClick={() => deleteReservation(r._id)}
                            disabled={isDeleting}
                            title="Delete reservation"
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
