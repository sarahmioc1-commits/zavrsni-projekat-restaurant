import "./Modal.css";

export default function Modal({ title, subtitle, onClose, children }) {
  const safeClose = () => {
    // ✅ ne puca ako onClose nije proslijeđen
    onClose?.();
  };

  return (
    <div
      className="overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) safeClose();
      }}
    >
      <div className="modal">
        <div className="modal__header">
          <div>
            <div className="modal__title">{title}</div>
            {subtitle ? <div className="modal__subtitle">{subtitle}</div> : null}
          </div>

          <button className="btn" onClick={safeClose} type="button">
            ✕
          </button>
        </div>

        <div className="modal__body">{children}</div>
      </div>
    </div>
  );
}
