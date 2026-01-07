import Container from "../components/layout/Container.jsx";

export default function HomePage({ onGoMenu, onOpenReservation, onOpenCart }) {
  return (
    <Container>
      <div style={{ padding: "24px 0" }}>
        <h2 style={{ fontSize: 36, margin: 0, fontWeight: 900 }}>
          Dobro došli u ForkFlow
        </h2>

        <p style={{ color: "var(--muted)", marginTop: 10, maxWidth: 720 }}>
          Brza narudžba, dostava i rezervacije stola — sve na jednom mjestu.
        </p>

        <div style={{ display: "flex", gap: 12, marginTop: 18, flexWrap: "wrap" }}>
          <button className="btn btn--primary" onClick={onGoMenu}>
            Pogledaj meni
          </button>
          <button className="btn" onClick={onOpenReservation}>
            Rezerviši sto
          </button>
          <button className="btn" onClick={onOpenCart}>
            Otvori korpu
          </button>
        </div>

        <div
          style={{
            marginTop: 24,
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 12,
          }}
        >
          <div style={{ border: "1px solid #2a2a2a", borderRadius: 14, padding: 14 }}>
            <div style={{ fontWeight: 800 }}>Dostava</div>
            <div style={{ color: "var(--muted)", marginTop: 6, fontSize: 14 }}>
              Naruči brzo i prati status u realnom vremenu.
            </div>
          </div>

          <div style={{ border: "1px solid #2a2a2a", borderRadius: 14, padding: 14 }}>
            <div style={{ fontWeight: 800 }}>Rezervacije</div>
            <div style={{ color: "var(--muted)", marginTop: 6, fontSize: 14 }}>
              Rezerviši sto bez poziva i čekanja.
            </div>
          </div>

          <div style={{ border: "1px solid #2a2a2a", borderRadius: 14, padding: 14 }}>
            <div style={{ fontWeight: 800 }}>Popularno</div>
            <div style={{ color: "var(--muted)", marginTop: 6, fontSize: 14 }}>
              Pronađi najpopularnija jela i akcije.
            </div>
          </div>
        </div>
      </div>
    </Container>
  );
}
