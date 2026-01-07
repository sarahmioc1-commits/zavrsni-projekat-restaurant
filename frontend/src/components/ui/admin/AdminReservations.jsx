import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { reservationsApi } from "../../../api/reservationsApi.js";

// STATUSI usklađeni sa backendom
const STATUS_LABELS = {
  pending: "novo",
  confirmed: "potvrđeno",
  rejected: "odbijeno",
  cancelled: "otkazano",
};

const STATUSES = Object.keys(STATUS_LABELS);

export default function AdminReservations() {
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [changingId, setChangingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const load = async () => {
    try {
      setLoading(true);
      const data = await reservationsApi.list();
      setItems(Array.isArray(data) ? data : []);
    } catch (e) {
      alert(e?.message || "Greška pri učitavanju rezervacija.");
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
      alert(e?.message || "Greška pri promjeni statusa.");
    } finally {
      setChangingId(null);
    }
  };

  const deleteReservation = async (id) => {
    const ok = window.confirm("Da li ste sigurni da želite obrisati ovu rezervaciju?");
    if (!ok) return;

    try {
      setDeletingId(id);
      await reservationsApi.delete(id);
      setItems((prev) => prev.filter((r) => r._id !== id));
    } catch (e) {
      alert(e?.message || "Greška pri brisanju rezervacije.");
    } finally {
      setDeletingId(null);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div style={{ padding: "48px 24px", minHeight: "100vh" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: 12,
            alignItems: "center",
          }}
        >
          <div>
            <h1 style={{ margin: 0, fontSize: 30, fontWeight: 900 }}>
              Rezervacije
            </h1>
            <div style={{ color: "var(--muted)", marginTop: 6 }}>
              Pregled i upravljanje rezervacijama.
            </div>
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <button className="btn" onClick={() => navigate("/admin")}>
              Nazad
            </button>
            <button
              className="btn btn--primary"
              onClick={load}
              disabled={loading}
            >
              Osvježi
            </button>
          </div>
        </div>

        <div style={{ marginTop: 16 }}>
          {loading && <p>Učitavanje...</p>}
          {!loading && items.length === 0 && <p>Nema rezervacija.</p>}

          {!loading &&
            items.map((r) => (
              <div
                key={r._id}
                style={{
                  border: "1px solid #2a2a2a",
                  borderRadius: 14,
                  padding: 14,
                  marginBottom: 12,
                  background: "#0f0f0f",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 12,
                  }}
                >
                  <strong>{r.name || "—"}</strong>
                  <span style={{ opacity: 0.8 }}>
                    {r.dateTime
                      ? new Date(r.dateTime).toLocaleString()
                      : "—"}
                  </span>
                </div>

                <div
                  style={{
                    fontSize: 13,
                    opacity: 0.8,
                    marginTop: 4,
                  }}
                >
                  {r.phone || "—"} ·{" "}
                  {r.guests ? `${r.guests} osobe` : "—"}
                </div>

                {r.note && (
                  <div
                    style={{
                      marginTop: 8,
                      color: "var(--muted)",
                      fontSize: 13,
                    }}
                  >
                    Napomena: {r.note}
                  </div>
                )}

                <div
                  style={{
                    marginTop: 10,
                    display: "flex",
                    gap: 10,
                  }}
                >
                  <select
                    value={r.status || "pending"}
                    disabled={changingId === r._id}
                    onChange={(e) =>
                      changeStatus(r._id, e.target.value)
                    }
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
                    onClick={() => deleteReservation(r._id)}
                    disabled={deletingId === r._id}
                    style={{
                      background: "#2a0f0f",
                      borderColor: "#552222",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {deletingId === r._id ? "Brišem..." : "Obriši"}
                  </button>
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
