import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import Modal from "../Modal.jsx";
import { authApi } from "../../../api/authApi";
import { useAuth } from "../../../context/AuthContext.jsx";

const styles = {
  card: {
    width: "100%",
    maxWidth: 600,
    margin: "0 auto",
    background: "linear-gradient(180deg, rgba(255,255,255,0.06), rgba(255,255,255,0.02))",
    border: "1px solid rgba(255,255,255,0.10)",
    borderRadius: 20,
    padding: 28,
    boxShadow: "0 20px 60px rgba(0,0,0,0.55)",
    color: "white",
  },
  header: { textAlign: "center", marginBottom: 14 },
  h2: { fontSize: 30, fontWeight: 750, margin: 0, letterSpacing: -0.3 },
  sub: { marginTop: 8, color: "rgba(255,255,255,0.70)", fontSize: 14 },

  field: { display: "grid", gap: 8 },
  labelRow: { display: "flex", alignItems: "center", justifyContent: "space-between" },
  label: { fontSize: 14, fontWeight: 650, color: "rgba(255,255,255,0.85)" },

  inputWrap: {
    height: 48,
    borderRadius: 12,
    background: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(255,255,255,0.14)",
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: "0 12px",
  },
  icon: { width: 18, height: 18, opacity: 0.85, flex: "0 0 auto" },
  input: {
    width: "100%",
    height: "100%",
    background: "transparent",
    border: "none",
    outline: "none",
    color: "white",
    fontSize: 15,
  },

  cta: {
    width: "100%",
    height: 48,
    borderRadius: 12,
    border: "none",
    cursor: "pointer",
    fontSize: 15,
    fontWeight: 750,
    color: "white",
    background: "linear-gradient(90deg, #f59e0b, #f97316)",
    boxShadow: "0 10px 30px rgba(249,115,22,0.22)",
  },
  ctaDisabled: { opacity: 0.65, cursor: "not-allowed" },

  divider: { position: "relative", margin: "14px 0 10px" },
  line: { height: 1, background: "rgba(255,255,255,0.10)" },
  dividerTextWrap: { position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" },
  dividerText: {
    padding: "0 10px",
    background: "rgba(15,15,15,0.95)",
    border: "1px solid rgba(255,255,255,0.06)",
    borderRadius: 999,
    fontSize: 13,
    color: "rgba(255,255,255,0.65)",
  },

  socialRow: { display: "grid", gridTemplateColumns: "1fr", gap: 12, marginTop: 8 },
  socialBtn: {
    height: 44,
    borderRadius: 12,
    border: "1px solid rgba(255,255,255,0.14)",
    background: "rgba(255,255,255,0.06)",
    color: "white",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "8px 10px",
    overflow: "hidden",
  },

  err: {
    marginTop: 10,
    color: "#ff6b6b",
    background: "rgba(255,107,107,0.10)",
    border: "1px solid rgba(255,107,107,0.25)",
    padding: "10px 12px",
    borderRadius: 12,
    fontSize: 14,
    lineHeight: 1.25,
  },

  bottom: {
    marginTop: 14,
    textAlign: "center",
    fontSize: 13,
    color: "rgba(255,255,255,0.65)",
  },
};

function PhoneIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07A19.5 19.5 0 0 1 3.15 10.8 19.8 19.8 0 0 1 .08 2.18 2 2 0 0 1 2.06 0h3a2 2 0 0 1 2 1.72c.12.86.3 1.7.54 2.5a2 2 0 0 1-.45 2.11L6 7a16 16 0 0 0 11 11l.67-1.15a2 2 0 0 1 2.11-.45c.8.24 1.64.42 2.5.54A2 2 0 0 1 22 16.92Z" />
    </svg>
  );
}

function UserIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <path d="M20 21a8 8 0 0 0-16 0" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

function isPhone(v) {
  const digits = (v || "").replace(/[^\d]/g, "");
  return digits.length >= 6;
}

export default function LoginModal({ open, onClose, onSuccess }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  const backTo = useMemo(() => location.state?.from?.pathname || "/", [location.state]);

  useEffect(() => {
    if (!open) {
      setErr("");
      setLoading(false);
      setPhone("");
      setName("");
    }
  }, [open]);

  const handlePhoneLogin = async (e) => {
    e.preventDefault();
    setErr("");

    if (!isPhone(phone)) {
      setErr("Please enter a valid phone number.");
      return;
    }
    if (!name.trim()) {
      setErr("Full name is required.");
      return;
    }

    setLoading(true);
    try {
      const res = await authApi.login({
        phone: phone.trim(),
        name: name.trim(),
      });

      login(res);
      onSuccess?.(res);
      onClose?.();
      navigate(backTo, { replace: true });
    } catch (error) {
      setErr(error?.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setErr("");
    setLoading(true);
    try {
      const idToken = credentialResponse?.credential;
      if (!idToken) throw new Error("Google token is missing.");

      const res = await authApi.loginWithGoogle({ idToken });

      login(res);
      onSuccess?.(res);
      onClose?.();
      navigate(backTo, { replace: true });
    } catch (error) {
      setErr(error?.message || "Google login failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={null} subtitle={null}>
      <div style={styles.card}>
        <div style={styles.header}>
          <h2 style={styles.h2}>Welcome Back</h2>
          <p style={styles.sub}>Log in with Google or your phone number</p>
        </div>

        <form onSubmit={handlePhoneLogin} style={{ display: "grid", gap: 14 }}>
          <div style={styles.field}>
            <div style={styles.labelRow}>
              <span style={styles.label}>Phone</span>
            </div>
            <div style={styles.inputWrap}>
              <PhoneIcon style={styles.icon} />
              <input
                style={styles.input}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Enter your phone number"
                required
              />
            </div>
          </div>

          <div style={styles.field}>
            <div style={styles.labelRow}>
              <span style={styles.label}>Full Name</span>
            </div>
            <div style={styles.inputWrap}>
              <UserIcon style={styles.icon} />
              <input
                style={styles.input}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{ ...styles.cta, ...(loading ? styles.ctaDisabled : null) }}
          >
            {loading ? "Logging in..." : "Log In"}
          </button>

          {err ? <div style={styles.err}>{err}</div> : null}
        </form>

        <div style={styles.divider}>
          <div style={styles.line} />
          <div style={styles.dividerTextWrap}>
            <span style={styles.dividerText}>Or continue with</span>
          </div>
        </div>

        <div style={styles.socialRow}>
          <div style={styles.socialBtn}>
            {googleClientId ? (
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={() => setErr("Google login failed.")}
                useOneTap={false}
                ux_mode="popup"
                theme="filled_black"
                size="large"
                shape="pill"
                text="continue_with"
                width="320"
              />
            ) : (
              <span style={{ fontSize: 13, color: "rgba(255,255,255,0.70)" }}>
                Google not configured
              </span>
            )}
          </div>
        </div>

        <div style={styles.bottom}>
          New here? Just log in — we’ll create your account automatically.
        </div>
      </div>
    </Modal>
  );
}
