import { useEffect, useState } from "react";
import Modal from "../Modal.jsx";
import { authApi } from "../../../api/authApi";
import { useAuth } from "../../../context/AuthContext.jsx";

export default function LoginModal({ open, onClose, pushToast }) {
  const { login } = useAuth();

  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      setPhone("");
      setName("");
      setLoading(false);
    }
  }, [open]);

  const handleClose = () => {
    setPhone("");
    setName("");
    setLoading(false);
    onClose?.();
  };

  const submit = async (e) => {
    e.preventDefault();

    const cleanPhone = phone.trim();
    const cleanName = name.trim();

    if (!cleanPhone) {
      pushToast?.("error", "Unesite broj telefona.");
      return;
    }

    try {
      setLoading(true);
      const data = await authApi.login({ phone: cleanPhone, name: cleanName });
      login(data);
      pushToast?.("success", `Prijavljena: ${data.user?.name || data.user?.phone}`);
      handleClose();
    } catch (err) {
      pushToast?.("error", err.message || "Greška pri prijavi.");
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <Modal
      title="Prijava"
      subtitle="Unesite telefon (i ime opcionalno)."
      onClose={handleClose}
    >
      <form
        onSubmit={submit}
        style={{ marginTop: 12, display: "grid", gap: 10 }}
        autoComplete="off"
      >
        <div style={{ display: "grid", gap: 6 }}>
          <label style={{ fontSize: 13, color: "var(--muted)" }}>Telefon *</label>
          <input
            className="input"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            autoFocus
            inputMode="tel"
            autoComplete="new-password"
            name="login_phone"
          />
        </div>

        <div style={{ display: "grid", gap: 6 }}>
          <label style={{ fontSize: 13, color: "var(--muted)" }}>Ime (opcionalno)</label>
          <input
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="off"
            name="login_name"
          />
        </div>

        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 6 }}>
          <button type="button" className="btn" onClick={handleClose} disabled={loading}>
            Odustani
          </button>
          <button type="submit" className="btn btn--primary" disabled={loading}>
            {loading ? "Prijava..." : "Nastavi"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
