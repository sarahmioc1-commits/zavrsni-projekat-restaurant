import { useEffect, useRef, useState } from "react";
import Modal from "../Modal.jsx";
import { reservationsApi } from "../../../api/reservationsApi.js";
import { useAuth } from "../../../context/AuthContext.jsx";

const STATUS_LABELS = {
  pending: "na čekanju",
  approved: "potvrđena",
  rejected: "odbijena",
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
      pushToast?.("error", e?.message || "Greška pri učitavanju rezervacija.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!open) return;

    // ✅ ako nije login — bez greške, samo zatvori
    if (!user) {
      onClose?.();
      return;
    }

    loadMyReservations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, user]);

  if (!open) return null;

  return (
    <Modal title="Moje rezervacije" onClose={onClose}>
      {loading && <p>Učitavanje...</p>}

      {!loading && reservations.length === 0 && (
        <p style={{ color: "var(--muted)" }}>Nemate nijednu rezervaciju.</p>
      )}

      {!loading &&
        reservations.map((r) => (
          <div
            key={r._id}
            style={{
              border: "1px solid #2a2a2a",
              borderRadius: 12,
              padding: 12,
              marginBottom: 10,
            }}
          >
            <div style={{ fontWeight: 700 }}>
              {new Date(r.dateTime).toLocaleString()}
            </div>

            <div style={{ fontSize: 14, color: "var(--muted)", marginTop: 4 }}>
              Broj osoba: {r.guests}
            </div>

            {r.note && (
              <div style={{ fontSize: 14, marginTop: 6 }}>
                Napomena: {r.note}
              </div>
            )}

            <div style={{ marginTop: 8, fontSize: 14, fontWeight: 700 }}>
              Status:{" "}
              <span
                style={{
                  color:
                    r.status === "approved"
                      ? "#4caf50"
                      : r.status === "rejected"
                      ? "#f44336"
                      : "#ff9800",
                }}
              >
                {STATUS_LABELS[r.status] || r.status}
              </span>
            </div>
          </div>
        ))}
    </Modal>
  );
}
