import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Routes, Route, useNavigate, useLocation } from "react-router-dom";
import "./App.css";

import Container from "./components/layout/Container.jsx";
import Header from "./components/layout/Header.jsx";
import { useAuth } from "./context/AuthContext.jsx";

import Toasts from "./components/ui/Toasts.jsx";
import Modal from "./components/ui/Modal.jsx";
import MenuPage from "./components/ui/menu/MenuPage.jsx";
import Cart from "./components/ui/Cart.jsx";
import AdminOrders from "./components/ui/admin/AdminOrders.jsx";
import AdminReservations from "./components/ui/admin/AdminReservations.jsx";
import LoginModal from "./components/ui/auth/LoginModal.jsx";

import MyOrdersModal from "./components/ui/orders/MyOrdersModal.jsx";
import MyReservationsModal from "./components/ui/reservation/MyReservationsModal.jsx";

import HomePage from "./pages/HomePage.jsx";
import AdminHome from "./pages/AdminHome.jsx";
import ReservationPage from "./pages/ReservationPage.jsx";

import AddToCartModal from "./components/ui/menu/AddToCartModal.jsx";
import StripeCheckoutModal from "./components/ui/payments/StripeCheckoutModal.jsx";

/* ===========================
   LOGIN ROUTE
=========================== */
function LoginRoute({ pushToast }) {
  const navigate = useNavigate();
  return (
    <div style={{ padding: "48px 24px", minHeight: "100vh" }}>
      <LoginModal open={true} onClose={() => navigate("/")} pushToast={pushToast} />
    </div>
  );
}

export default function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const isAdminRoute = location.pathname.startsWith("/admin");

  /* ===========================
     SCROLL REFS (HOME)
  =========================== */
  const aboutRef = useRef(null);
  const reserveRef = useRef(null);
  const contactRef = useRef(null);

  /* ===========================
     UI STATE
  =========================== */
  const [toasts, setToasts] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartCloseConfirmOpen, setCartCloseConfirmOpen] = useState(false);
  const [myOrdersOpen, setMyOrdersOpen] = useState(false);
  const [myReservationsOpen, setMyReservationsOpen] = useState(false);

  const [cart, setCart] = useState([]);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [activeItem, setActiveItem] = useState(null);

  const [cardPayOpen, setCardPayOpen] = useState(false);
  const [cardOrderId, setCardOrderId] = useState("");
  const [cardPaymentCompleted, setCardPaymentCompleted] = useState(false);
  const [cardCancelConfirmOpen, setCardCancelConfirmOpen] = useState(false);

  /* ===========================
     TOAST
  =========================== */
  const pushToast = useCallback((type, text) => {
    const id = crypto?.randomUUID?.() ?? String(Date.now() + Math.random());
    setToasts((prev) => [{ id, type, text }, ...prev].slice(0, 4));
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2600);
  }, []);

  /* ===========================
     ESC CLOSE
  =========================== */
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      setCartOpen(false);
      setCartCloseConfirmOpen(false);
      setMyOrdersOpen(false);
      setMyReservationsOpen(false);
      setAddModalOpen(false);
      setActiveItem(null);
      setCardPayOpen(false);
      setCardOrderId("");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /* ===========================
     SCROLL HANDLER
  =========================== */
  const goHomeAndScroll = (ref) => {
    if (location.pathname !== "/") {
      navigate("/");
      setTimeout(() => {
        ref?.current?.scrollIntoView({ behavior: "smooth" });
      }, 150);
    } else {
      ref?.current?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const goPageTop = (path) => {
    if (location.pathname !== path) {
      navigate(path);
      setTimeout(() => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }, 150);
      return;
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  /* ===========================
     CART TOTAL
  =========================== */
  const cartTotal = useMemo(
    () =>
      cart.reduce((sum, it) => sum + Number(it.price || 0) * Number(it.qty || 0), 0),
    [cart]
  );

  const handleStartCardPayment = (orderId) => {
    setCardOrderId(orderId);
    setCardPaymentCompleted(false);
    setCardPayOpen(true);
  };

  const handleRequestCloseCart = () => {
    if (cart.length === 0) {
      setCartOpen(false);
      setCartCloseConfirmOpen(false);
      return;
    }
    setCartCloseConfirmOpen(true);
  };

  const handleCloseCart = () => {
    setCartOpen(false);
    setCartCloseConfirmOpen(false);
  };

  const handlePaymentPaid = () => {
    setCardPaymentCompleted(true);
  };

  const handleCloseCardPayment = () => {
    if (cardPaymentCompleted) {
      setCardPayOpen(false);
      return;
    }
    setCardCancelConfirmOpen(true);
  };

  const handleAddToCart = (item) => {
    if (!user) {
      navigate("/login");
      return;
    }
    setActiveItem(item);
    setAddModalOpen(true);
  };

  const handleConfirmAdd = (payload) => {
    setCart((prev) => {
      const matchIndex = prev.findIndex(
        (it) =>
          it._id === payload._id &&
          JSON.stringify(it.addons || []) === JSON.stringify(payload.addons || []) &&
          String(it.note || "") === String(payload.note || "")
      );

      if (matchIndex === -1) {
        return [...prev, payload];
      }

      const next = [...prev];
      next[matchIndex] = {
        ...next[matchIndex],
        qty: Number(next[matchIndex].qty || 0) + Number(payload.qty || 0),
      };
      return next;
    });

    setAddModalOpen(false);
    setActiveItem(null);
    pushToast?.("success", "Dodano u korpu.");
  };


  return (
    <div style={{ minHeight: "100vh" }}>
      <Toasts toasts={toasts} />

      {/* ✅ JEDAN HEADER ZA SVE STRANICE */}
      {!isAdminRoute && (
        <Header
          onOpenCart={() => setCartOpen(true)}
          onOpenLogin={() => navigate("/login")}
          onOpenMyOrders={() => setMyOrdersOpen(true)}
          onOpenMyReservations={() => setMyReservationsOpen(true)}
          onGoHome={() => goPageTop("/")}
          onGoMenu={() => goPageTop("/menu")}
          onGoAbout={() => goHomeAndScroll(aboutRef)}
          onGoReservations={() => navigate("/reservations")}
          onGoContact={() => goHomeAndScroll(contactRef)}
        />
      )}

      <Routes>
        <Route path="/login" element={<LoginRoute pushToast={pushToast} />} />

        <Route
          path="/"
          element={
            <HomePage
              onGoMenu={() => navigate("/menu")}
              onAddToCart={handleAddToCart}
              onOpenReservation={() => navigate("/reservations")}
              aboutRef={aboutRef}
              reserveRef={reserveRef}
              contactRef={contactRef}
            />
          }
        />

        <Route path="/reservations" element={<ReservationPage />} />

        <Route
          path="/menu"
          element={
            <Container>
              <MenuPage onAddToCart={handleAddToCart} pushToast={pushToast} />
            </Container>
          }
        />

        <Route path="/admin" element={<AdminHome />} />
        <Route path="/admin/orders" element={<AdminOrders />} />
        <Route path="/admin/reservations" element={<AdminReservations />} />
      </Routes>

      {/* MODALS */}
      {cartOpen && (
        <Modal
          title="Vaša korpa"
          subtitle={`Ukupno: ${cartTotal.toFixed(2)} KM`}
          onClose={handleRequestCloseCart}
        >
          <Cart
            cart={cart}
            setCart={setCart}
            pushToast={pushToast}
            onClose={handleCloseCart}
            onRequestClose={handleRequestCloseCart}
            onOpenLogin={() => navigate("/login")}
            onGoMenu={() => {
              handleCloseCart();
              navigate("/menu");
            }}
            onStartCardPayment={handleStartCardPayment}
          />
        </Modal>
      )}
      {cartCloseConfirmOpen && (
        <Modal
          title="Zatvoriti narudzbu?"
          subtitle="Ako zatvorite, uneseni podaci ce biti izgubljeni."
          onClose={() => setCartCloseConfirmOpen(false)}
        >
          <div className="confirmDialog">
            <p className="confirmDialog__text">
              Da li ste sigurni da zelite zatvoriti narudzbu?
            </p>
            <div className="confirmDialog__actions">
              <button className="btn" onClick={handleCloseCart}>
                Zatvori
              </button>
              <button
                className="btn btn--primary confirmDialog__btn"
                onClick={() => setCartCloseConfirmOpen(false)}
              >
                Nastavi sa placanjem
              </button>
            </div>
          </div>
        </Modal>
      )}
      {cardPayOpen && (
        <Modal
          title="Plaćanje karticom"
          subtitle="Unesite podatke kartice i potvrdite plaćanje."
          onClose={handleCloseCardPayment}
          closeOnBackdrop={false}
        >
          <StripeCheckoutModal
            open={true}
            orderId={cardOrderId}
            onClose={() => setCardPayOpen(false)}
            onCancel={handleCloseCardPayment}
            onPaid={handlePaymentPaid}
            pushToast={pushToast}
          />
        </Modal>
      )}
      {cardCancelConfirmOpen && (
        <Modal
          title="Zatvoriti placanje?"
          subtitle="Zatvaranjem prekidate placanje i vracate se na pocetak."
          onClose={() => setCardCancelConfirmOpen(false)}
        >
          <div className="confirmDialog">
            <p className="confirmDialog__text">
              Are you sure you want to close this window?
            </p>
            <div className="confirmDialog__actions">
              <button
                className="btn"
                onClick={() => {
                  setCardCancelConfirmOpen(false);
                  setCardPayOpen(false);
                }}
              >
                Close
              </button>
              <button
                className="btn btn--primary confirmDialog__btn"
                onClick={() => {
                  setCardCancelConfirmOpen(false);
                }}
              >
                Continue payment
              </button>
            </div>
          </div>
        </Modal>
      )}
      <AddToCartModal
        open={addModalOpen}
        item={activeItem}
        onClose={() => {
          setAddModalOpen(false);
          setActiveItem(null);
        }}
        onConfirm={handleConfirmAdd}
      />
      <MyOrdersModal open={myOrdersOpen} onClose={() => setMyOrdersOpen(false)} pushToast={pushToast} />
      <MyReservationsModal
        open={myReservationsOpen}
        onClose={() => setMyReservationsOpen(false)}
        pushToast={pushToast}
      />
    </div>
  );
}


