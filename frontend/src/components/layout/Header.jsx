import "./Header.css";
import { useAuth } from "../../context/AuthContext.jsx";

export default function Header({
  onOpenCart,
  onOpenLogin,
  onOpenMyOrders,
  onOpenMyReservations,
}) {
  const { user, logout } = useAuth();

  return (
    <header className="header">
      <div className="brandWrap">
        <h1 className="brand">ForkFlow</h1>
      </div>

      <nav className="header__actions" aria-label="Glavna navigacija">
        {!user ? (
          <button className="btn btn--ghost" onClick={onOpenLogin}>
            Prijavi se
          </button>
        ) : (
          <>
            <button className="btn btn--ghost" onClick={onOpenMyOrders}>
              Moje narudžbe
            </button>

            <button className="btn btn--ghost" onClick={onOpenMyReservations}>
              Moje rezervacije
            </button>

            <button className="btn btn--ghost" onClick={logout}>
              Odjava
            </button>
          </>
        )}

        <button className="btn btn--primary" onClick={onOpenCart}>
          Korpa
        </button>
      </nav>
    </header>
  );
}
