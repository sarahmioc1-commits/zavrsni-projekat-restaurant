import { useNavigate } from "react-router-dom";

export default function AdminHome() {
  const navigate = useNavigate();

  const goOrders = () => navigate("/admin/orders");
  const goReservations = () => navigate("/admin/reservations");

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
              Upravljanje narudžbama i rezervacijama.
            </div>
          </div>

          <button className="btn" onClick={() => navigate("/")}>
            Nazad na korisnički dio
          </button>
        </div>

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
      </div>
    </div>
  );
}
