import { useCallback, useEffect, useMemo, useState } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";

import Container from "./components/layout/Container.jsx";
import Header from "./components/layout/Header.jsx";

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

import ReservationForm from "./components/ui/reservation/ReservationForm.jsx";
import AdminHome from "./pages/AdminHome.jsx";

import { reservationsApi } from "./api/reservationsApi.js";
import AddToCartModal from "./components/ui/menu/AddToCartModal.jsx";

import StripeCheckoutModal from "./components/ui/payments/StripeCheckoutModal.jsx";

export default function App() {
  const navigate = useNavigate();

  const [toasts, setToasts] = useState([]);

  const [cartOpen, setCartOpen] = useState(false);
  const [reservationOpen, setReservationOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [myOrdersOpen, setMyOrdersOpen] = useState(false);
  const [myReservationsOpen, setMyReservationsOpen] = useState(false);

  const [cart, setCart] = useState([]);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [activeItem, setActiveItem] = useState(null);

  // ✅ NOVO: Stripe modal state
  const [cardPayOpen, setCardPayOpen] = useState(false);
  const [cardOrderId, setCardOrderId] = useState("");

  const pushToast = useCallback((type, text) => {
    const id = crypto?.randomUUID?.() ?? String(Date.now() + Math.random());
    const toast = { id, type, text };
    setToasts((prev) => [toast, ...prev].slice(0, 4));
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2600);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      setCartOpen(false);
      setReservationOpen(false);
      setLoginOpen(false);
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

  const addToCart = (newItem) => {
    const normalizeAddons = (addons = []) =>
      addons
        .slice()
        .sort((a, b) => String(a.name).localeCompare(String(b.name), "bs"))
        .map((a) => `${a.name}:${Number(a.price || 0)}`)
        .join("|");

    const newKey = `${newItem._id}__${normalizeAddons(newItem.addons)}__${(
      newItem.note || ""
    ).trim()}`;

    setCart((prev) => {
      const idx = prev.findIndex((it) => {
        const itKey = `${it._id}__${normalizeAddons(it.addons)}__${(
          it.note || ""
        ).trim()}`;
        return itKey === newKey;
      });

      if (idx !== -1) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], qty: copy[idx].qty + (newItem.qty || 1) };
        return copy;
      }

      return [
        {
          _id: newItem._id,
          name: newItem.name,
          price: Number(newItem.price || 0),
          qty: Number(newItem.qty || 1),
          note: newItem.note || "",
          addons: Array.isArray(newItem.addons) ? newItem.addons : [],
        },
        ...prev,
      ];
    });

    setAddModalOpen(false);
    setActiveItem(null);
    pushToast("success", "Dodano u korpu.");
  };

  const openAddModal = (item) => {
    const hasAddons =
      !!item?.addonsEnabled && Array.isArray(item?.addons) && item.addons.length > 0;

    if (!hasAddons) {
      addToCart({
        _id: item._id,
        name: item.name,
        price: Number(item.price || 0),
        qty: 1,
        addons: [],
        note: "",
      });
      return;
    }

    setActiveItem(item);
    setAddModalOpen(true);
  };

  const cartTotal = useMemo(() => {
    return cart.reduce((sum, it) => {
      const addonsSum = Array.isArray(it.addons)
        ? it.addons.reduce((s, a) => s + Number(a.price || 0), 0)
        : 0;
      const unit = Number(it.price || 0) + addonsSum;
      return sum + unit * Number(it.qty || 0);
    }, 0);
  }, [cart]);

  const submitReservation = async ({ name, phone, dateTime, peopleCount, notes }) => {
    try {
      await reservationsApi.create({
        name,
        phone,
        dateTime,
        guests: Number(peopleCount),
        note: notes || "",
      });

      setReservationOpen(false);
      pushToast("success", "Rezervacija poslana. Čekate potvrdu.");
    } catch (e) {
      pushToast("error", e?.message || "Greška pri slanju rezervacije.");
    }
  };

  // ✅ kad Cart napravi order sa CARD, otvori Stripe checkout
  const startCardPayment = (orderId) => {
    if (!orderId) {
      pushToast("error", "Ne mogu pokrenuti plaćanje (nema orderId).");
      return;
    }
    setCardOrderId(orderId);
    setCardPayOpen(true);
  };

  return (
    <div style={{ padding: "48px 24px", minHeight: "100vh" }}>
      <Toasts toasts={toasts} />

      <Routes>
        <Route
          path="/"
          element={
            <Container>
              <Header
                onOpenReservation={() => setReservationOpen(true)}
                onOpenCart={() => setCartOpen(true)}
                onOpenLogin={() => setLoginOpen(true)}
                onOpenMyOrders={() => setMyOrdersOpen(true)}
                onOpenMyReservations={() => setMyReservationsOpen(true)}
              />

              <HomePage
                onGoMenu={() => navigate("/menu")}
                onOpenReservation={() => setReservationOpen(true)}
                onOpenCart={() => setCartOpen(true)}
              />
            </Container>
          }
        />

        <Route
          path="/menu"
          element={
            <Container>
              <Header
                onOpenReservation={() => setReservationOpen(true)}
                onOpenCart={() => setCartOpen(true)}
                onOpenLogin={() => setLoginOpen(true)}
                onOpenMyOrders={() => setMyOrdersOpen(true)}
                onOpenMyReservations={() => setMyReservationsOpen(true)}
              />

              <MenuPage onAddToCart={openAddModal} pushToast={pushToast} />
            </Container>
          }
        />

        <Route path="/admin" element={<AdminHome />} />
        <Route path="/admin/orders" element={<AdminOrders open={true} onClose={() => {}} />} />
        <Route path="/admin/reservations" element={<AdminReservations />} />
      </Routes>

      <AddToCartModal
        open={addModalOpen}
        item={activeItem}
        onClose={() => {
          setAddModalOpen(false);
          setActiveItem(null);
        }}
        onConfirm={addToCart}
      />

      {cartOpen && (
        <Modal
          title="Vaša korpa"
          subtitle={`Ukupno: ${cartTotal.toFixed(2)} KM`}
          onClose={() => setCartOpen(false)}
        >
          <Cart
            cart={cart}
            setCart={setCart}
            pushToast={pushToast}
            onClose={() => setCartOpen(false)}
            onOpenLogin={() => setLoginOpen(true)}
            onStartCardPayment={startCardPayment}
          />
        </Modal>
      )}

      {cardPayOpen && (
        <Modal
          title="Plaćanje karticom"
          subtitle="Sigurna naplata (Stripe)"
          onClose={() => {
            setCardPayOpen(false);
            setCardOrderId("");
          }}
        >
          <StripeCheckoutModal
            open={cardPayOpen}
            orderId={cardOrderId}
            pushToast={pushToast}
            onClose={() => {
              setCardPayOpen(false);
              setCardOrderId("");
              setCartOpen(false);
              setCart([]); // korpa se smatra završena nakon plaćanja
            }}
          />
        </Modal>
      )}

      {reservationOpen && (
        <Modal
          title="Rezervacija stola"
          subtitle="Popunite podatke i pošaljite rezervaciju."
          onClose={() => setReservationOpen(false)}
        >
          <ReservationForm
            onCancel={() => setReservationOpen(false)}
            onSubmit={async (data) => {
              await submitReservation(data);
            }}
          />
        </Modal>
      )}

      <MyOrdersModal
        open={myOrdersOpen}
        onClose={() => setMyOrdersOpen(false)}
        pushToast={pushToast}
      />

      <MyReservationsModal
        open={myReservationsOpen}
        onClose={() => setMyReservationsOpen(false)}
        pushToast={pushToast}
      />

      <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} pushToast={pushToast} />
    </div>
  );
}
