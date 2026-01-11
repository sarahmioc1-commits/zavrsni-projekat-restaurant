import { useEffect, useRef, useState } from "react";
import Modal from "../Modal.jsx";
import { reservationsApi } from "../../../api/reservationsApi.js";
import { useAuth } from "../../../context/AuthContext.jsx";

const STATUS_LABELS = {
  pending: "PENDING",
  confirmed: "CONFIRMED",
  rejected: "REJECTED",
  cancelled: "CANCELLED",
};

export default function MyReservationsModal({ open, onClose, pushToast }) {
  const { user } = useAuth();
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(false);

  const unauthHandledRef = useRef(false);

  const isUnauthorized = (e) => {
    const msg = (e?.message || "").toLowerCase();
    const status = e?.status || e?.response?.status;
    return status === 401 || msg.includes("niste prijavljeni") || msg.includes("unauthorized");
  };

  const loadMyReservations = async () => {
    try {
      setLoading(true);
      const data = await reservationsApi.my();
      setReservations(Array.isArray(data) ? data : []);
      unauthHandledRef.current = false;
    } catch (e) {
      if (isUnauthorized(e)) {
        if (!unauthHandledRef.current) {
          unauthHandledRef.current = true;
          onClose?.();
        }
        return;
      }
      pushToast?.("error", e?.message || "Error loading reservations.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!open) return;

    if (!user) {
      onClose?.();
      return;
    }

    loadMyReservations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, user]);

  if (!open) return null;

  return (
    <Modal onClose={onClose}>
      <div className="myres-card">
        <div className="myres-header">
          <h2 className="myres-title">My Reservations</h2>
          <p className="myres-subtitle">Overview and reservation status.</p>
        </div>

        {loading && <p className="myres-muted">Loading...</p>}

        {!loading && reservations.length === 0 && (
          <p className="myres-muted">You have no reservations.</p>
        )}

        {!loading && reservations.length > 0 && (
          <div className="myres-list">
            {reservations.map((r) => {
              const statusKey = r.status || "pending";
              const dateObj = new Date(r.dateTime);
              const dateLabel = dateObj.toLocaleString();
              const timeLabel = dateObj.toLocaleTimeString();

              return (
                <div key={r._id} className="myres-item">
                  <div className="myres-top">
                    <div className="myres-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" role="img" aria-hidden="true">
                        <path
                          d="M7 4v2M17 4v2M5 9h14M6 6h12a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                        />
                      </svg>
                    </div>

                    <div className="myres-info">
                      <div className="myres-date">{dateLabel}</div>
                      <div className="myres-meta-row">
                        <span className="myres-meta-item">
                          <svg viewBox="0 0 24 24" role="img" aria-hidden="true">
                            <path
                              d="M16 11a4 4 0 1 0-4-4 4 4 0 0 0 4 4zm-8 0a3 3 0 1 0-3-3 3 3 0 0 0 3 3zm8 2c-3.33 0-6 1.34-6 4v1h12v-1c0-2.66-2.67-4-6-4zm-8 1c-2.67 0-4 1.34-4 3v1h6v-1c0-1.06.34-1.99.98-2.69A6.4 6.4 0 0 0 8 14z"
                              fill="currentColor"
                            />
                          </svg>
                          {r.guests} guests
                        </span>
                        <span className="myres-meta-item">
                          <svg viewBox="0 0 24 24" role="img" aria-hidden="true">
                            <path
                              d="M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0z"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.6"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                          {timeLabel}
                        </span>
                      </div>
                    </div>

                    <span className={`myres-status myres-status--${statusKey}`}>
                      <span className="myres-status-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" role="img" aria-hidden="true">
                          <path
                            d="M12 8v5m0 4h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                          />
                        </svg>
                      </span>
                      {STATUS_LABELS[statusKey] || statusKey}
                    </span>
                  </div>

                  {r.note && <div className="myres-note">Note: {r.note}</div>}

                  <div className="myres-divider" />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Modal>
  );
}
