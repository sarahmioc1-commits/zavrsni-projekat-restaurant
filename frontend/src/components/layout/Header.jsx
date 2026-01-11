import "./Header.css";
import { useAuth } from "../../context/AuthContext.jsx";

function IconUser({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20 21a8 8 0 0 0-16 0" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

function IconBag({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 7h12l1 14H5L6 7Z" />
      <path d="M9 7a3 3 0 0 1 6 0" />
    </svg>
  );
}

function IconCube({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M7 4.5 12 2l5 2.5v5.5L12 12 7 10z" />
      <path d="M7 4.5v5.5l5 2.5V7z" />
      <path d="M12 7v5.5l5-2.5V4.5z" />
    </svg>
  );
}

function IconCalendar({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M7 3v4M17 3v4M4 8h16M6 12h4m-4 4h8M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z" />
    </svg>
  );
}

function LogoMark({ className = "" }) {
  return (
    <span className={`ffmark ${className}`} aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M3 2l2.01 18.23L12 22l6.99-1.77L21 2z" />
        <path d="M12 6v12M8 10h8M8 14h8" />
      </svg>
    </span>
  );
}

export default function Header({
  onOpenCart,
  onOpenLogin,
  onOpenMyOrders,
  onOpenMyReservations,
  onGoHome,
  onGoAbout,
  onGoContact,

  // OPTIONAL (da ti radi kao na slici)
  onGoMenu,
  onGoReservations,
  currentPage, // npr: "home" | "menu" | "reservations" | "about" | "contact"
}) {
  const { user, logout } = useAuth();

  const safe = (fn) => (typeof fn === "function" ? fn : () => {});

  const goHome = safe(onGoHome);
  const goMenu = safe(onGoMenu);
  const goReservations = safe(onGoReservations);
  const goAbout = safe(onGoAbout);
  const goContact = safe(onGoContact);

  const isActive = (key) => (currentPage ? currentPage === key : false);

  return (
    <header className="ffbar" role="banner">
      <div className="ffbar__inner">
        {/* LEFT: logo */}
        <button type="button" className="ffbrand" onClick={goHome} aria-label="Go to home">
          <LogoMark />
          <span className="ffbrand__text">
            Fork<span className="ffbrand__accent">Flow</span>
          </span>
        </button>

        {/* CENTER: nav */}
        <nav className="ffnav" aria-label="Main navigation">
          <button type="button" className={`fflink ${isActive("home") ? "is-active" : ""}`} onClick={goHome}>
            HOME
          </button>
          <button type="button" className={`fflink ${isActive("menu") ? "is-active" : ""}`} onClick={goMenu}>
            MENU
          </button>
          <button
            type="button"
            className={`fflink ${isActive("reservations") ? "is-active" : ""}`}
            onClick={goReservations}
          >
            RESERVATIONS
          </button>
          <button type="button" className={`fflink ${isActive("about") ? "is-active" : ""}`} onClick={goAbout}>
            ABOUT
          </button>
          <button type="button" className={`fflink ${isActive("contact") ? "is-active" : ""}`} onClick={goContact}>
            CONTACT
          </button>

          {/* Ako si ulogovana, možeš imati i ova 2 dugmeta (ne smetaju slici) */}
          {user && (
            <div className="ffpillGroup" role="group" aria-label="My account shortcuts">
              <button type="button" className="fflink fflink--pill ffpillGroup__item" onClick={safe(onOpenMyOrders)}>
                <IconBag className="fficon fflink__icon" />
                MY ORDERS
              </button>
              <button
                type="button"
                className="fflink fflink--pill ffpillGroup__item"
                onClick={safe(onOpenMyReservations)}
              >
                <IconCalendar className="fficon fflink__icon" />
                MY RESERVATIONS
              </button>
            </div>
          )}
        </nav>

        {/* RIGHT: actions */}
        <div className="ffactions">
          {!user ? (
            <button type="button" className="ffaction" onClick={safe(onOpenLogin)}>
              <IconUser className="fficon" />
              <span className="ffaction__text">LOG IN</span>
            </button>
          ) : (
            <button type="button" className="ffaction" onClick={logout}>
              <IconUser className="fficon" />
              <span className="ffaction__text">LOG OUT</span>
            </button>
          )}

          {/* ✅ KORPA samo kad je ulogovan */}
          {user ? (
            <button type="button" className="ffcart" onClick={safe(onOpenCart)} aria-label="Open cart">
              <IconBag className="fficon" />
              <span className="ffcart__text">CART</span>
            </button>
          ) : (
            // placeholder da se ne pomjera layout kad se uloguje
            <span className="ffcart ffcart--placeholder" aria-hidden="true" />
          )}
        </div>
      </div>
    </header>
  );
}
