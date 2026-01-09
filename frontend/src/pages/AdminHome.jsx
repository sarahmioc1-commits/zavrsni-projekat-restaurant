import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { reviewsApi } from "../api/reviewsApi";

export default function AdminHome() {
  const navigate = useNavigate();

  const goOrders = () => navigate("/admin/orders");
  const goReservations = () => navigate("/admin/reservations");

  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    reviewsApi
      .list()
      .then((data) => setReviews(Array.isArray(data) ? data : []))
      .catch(() => setReviews([]));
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
            <h1 style={{ margin: 0, fontSize: 34, fontWeight: 900 }}>Admin</h1>
            <div style={{ color: "var(--muted)", marginTop: 6 }}>
              Upravljanje narudžbama, rezervacijama i recenzijama.
            </div>
          </div>

          <button className="btn" onClick={() => navigate("/")}>
            Nazad na korisnički dio
          </button>
        </div>

        {/* ADMIN KARTICE */}
        <div
          style={{
            marginTop: 20,
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: 12,
          }}
        >
          <div
            onClick={goOrders}
            style={{
              cursor: "pointer",
              border: "1px solid #2a2a2a",
              borderRadius: 16,
              padding: 16,
              background: "#0f0f0f",
            }}
          >
            <div style={{ fontSize: 18, fontWeight: 900 }}>Narudžbe</div>
            <div style={{ color: "var(--muted)", marginTop: 6 }}>
              Pregled i promjena statusa narudžbi.
            </div>
            <div style={{ marginTop: 12 }}>
              <button
                className="btn btn--primary"
                onClick={(e) => {
                  e.stopPropagation();
                  goOrders();
                }}
              >
                Otvori
              </button>
            </div>
          </div>

          <div
            onClick={goReservations}
            style={{
              cursor: "pointer",
              border: "1px solid #2a2a2a",
              borderRadius: 16,
              padding: 16,
              background: "#0f0f0f",
            }}
          >
            <div style={{ fontSize: 18, fontWeight: 900 }}>Rezervacije</div>
            <div style={{ color: "var(--muted)", marginTop: 6 }}>
              Pregled svih zahtjeva za rezervaciju stola.
            </div>
            <div style={{ marginTop: 12 }}>
              <button
                className="btn btn--primary"
                onClick={(e) => {
                  e.stopPropagation();
                  goReservations();
                }}
              >
                Otvori
              </button>
            </div>
          </div>
        </div>

        {/* ADMIN RECENZIJE */}
        <div style={{ marginTop: 36 }}>
          <h2 style={{ fontSize: 26, fontWeight: 900, marginBottom: 12 }}>
            Recenzije korisnika
          </h2>

          {reviews.length === 0 && (
            <div style={{ color: "var(--muted)" }}>
              Trenutno nema recenzija.
            </div>
          )}

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
              gap: 12,
            }}
          >
            {reviews.map((r) => (
              <div
                key={r._id}
                style={{
                  border: "1px solid #2a2a2a",
                  borderRadius: 14,
                  padding: 14,
                  background: "#0f0f0f",
                }}
              >
                <div style={{ fontWeight: 800 }}>
                  {r.user?.name ?? "Nepoznat korisnik"}
                </div>

                <div style={{ color: "#f5c518", margin: "6px 0" }}>
                  {"★".repeat(r.rating)}
                  {"☆".repeat(5 - r.rating)}
                </div>

                {r.comment && (
                  <div style={{ fontSize: 14, color: "var(--muted)" }}>
                    {r.comment}
                  </div>
                )}

                <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 8 }}>
                  {new Date(r.createdAt).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
