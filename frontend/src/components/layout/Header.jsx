import "./Header.css";
import { useAuth } from "../../context/AuthContext.jsx";

export default function Header({
  onOpenReservation,
  onOpenCart,
  onOpenLogin,
  onOpenMyOrders,
  onOpenMyReservations, // ⬅️ DODANO
}) {
  const { user, logout } = useAuth();

  return (
    <header className="header">
      <div>
        <h1 className="brand">ForkFlow</h1>
        <div className="tagline">Meni • Dostava • Rezervacije</div>
      </div>

      <div className="header__actions">
        {!user ? (
          <button className="btn" onClick={onOpenLogin}>
            Prijavi se
          </button>
        ) : (
          <>
            <div style={{ color: "var(--muted)", fontSize: 14 }}>
              Ulogovana: <b>{user.name || user.phone}</b>
            </div>

            <button className="btn" onClick={onOpenMyOrders}>
              Moje narudžbe
            </button>

            <button className="btn" onClick={onOpenMyReservations}>
              Moje rezervacije
            </button>

            <button className="btn" onClick={logout}>
              Odjava
            </button>
          </>
        )}

        <button className="btn btn--primary" onClick={onOpenReservation}>
          Rezerviši sto
        </button>

        <button className="btn" onClick={onOpenCart}>
          Korpa
        </button>
      </div>
    </header>
  );
}
