import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import Modal from "../Modal.jsx";
import { authApi } from "../../../api/authApi";
import { useAuth } from "../../../context/AuthContext.jsx";

export default function LoginModal({ open, onClose, onSuccess }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  const backTo = location.state?.from?.pathname || "/";

  useEffect(() => {
    if (!open) {
      setErr("");
      setLoading(false);
    }
  }, [open]);

  const handlePhoneLogin = async (e) => {
    e.preventDefault();
    setErr("");
    setLoading(true);

    try {
      const res = await authApi.login({
        phone,
        name: name?.trim() || "",
      });

      // ✅ update AuthContext + localStorage odmah
      login(res);

      onSuccess?.(res);
      onClose?.();
      navigate(backTo, { replace: true });
    } catch (error) {
      setErr(error?.message || "Neuspješna prijava.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setErr("");
    setLoading(true);

    try {
      const idToken = credentialResponse?.credential;
      if (!idToken) throw new Error("Google token nije stigao (credential missing).");

      const res = await authApi.loginWithGoogle({ idToken });

      // ✅ update AuthContext + localStorage odmah
      login(res);

      onSuccess?.(res);
      onClose?.();
      navigate(backTo, { replace: true });
    } catch (error) {
      setErr(error?.message || "Google prijava nije uspjela.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Prijava" subtitle="Telefon ili Google (Gmail).">
      <div style={{ display: "grid", gap: 14 }}>
        {googleClientId ? (
          <div style={{ display: "flex", justifyContent: "center" }}>
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() => setErr("Google prijava nije uspjela.")}
              useOneTap={false}
              ux_mode="popup"
            />
          </div>
        ) : (
          <div style={{ color: "#ffcc66", fontSize: 13, lineHeight: 1.35 }}>
            Google prijava nije podešena: fali <b>VITE_GOOGLE_CLIENT_ID</b> u frontend/.env
          </div>
        )}

        <div style={{ display: "flex", alignItems: "center", gap: 10, opacity: 0.7 }}>
          <div style={{ height: 1, background: "rgba(255,255,255,0.12)", flex: 1 }} />
          <div>ILI</div>
          <div style={{ height: 1, background: "rgba(255,255,255,0.12)", flex: 1 }} />
        </div>

        <form onSubmit={handlePhoneLogin} style={{ display: "grid", gap: 12 }}>
          <label style={{ display: "grid", gap: 6 }}>
            <span>Telefon *</span>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="npr. 061/123-456"
              required
            />
          </label>

          <label style={{ display: "grid", gap: 6 }}>
            <span>Ime (opcionalno)</span>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="npr. Sarah" />
          </label>

          {err ? (
            <div style={{ color: "#ff6b6b", fontSize: 14, lineHeight: 1.3 }}>{err}</div>
          ) : null}

          <button type="submit" disabled={loading} style={{ marginTop: 6 }}>
            {loading ? "Prijavljujem..." : "Nastavi"}
          </button>
        </form>
      </div>
    </Modal>
  );
}
