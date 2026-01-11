import "./Toasts.css";

export default function Toasts({ toasts }) {
  return (
    <div className="toasts">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast--${t.type || "info"}`}>
          <div className="toast__title">
            {t.type === "success" ? "Uspjeh" : "Greska"}
          </div>
          <div className="toast__text">{t.text}</div>
        </div>
      ))}
    </div>
  );
}

