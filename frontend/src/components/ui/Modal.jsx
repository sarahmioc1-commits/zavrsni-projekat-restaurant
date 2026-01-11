import "./Modal.css";

export default function Modal({
  open = true,
  onClose,
  closeOnBackdrop = true,
  children,
}) {
  if (!open) return null;

  const safeClose = () => {
    onClose?.();
  };

  return (
    <div
      className="overlay"
      onMouseDown={(e) => {
        if (!closeOnBackdrop) return;
        if (e.target === e.currentTarget) safeClose();
      }}
    >
      <div className="modal__contentWrap">
        <button className="modal__close" onClick={safeClose} type="button" aria-label="Close">
          ✕
        </button>

        {children}
      </div>
    </div>
  );
}
