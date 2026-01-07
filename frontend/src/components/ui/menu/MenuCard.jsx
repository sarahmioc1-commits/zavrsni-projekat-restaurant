import "./MenuCard.css";

export default function MenuCard({ item, onAdd }) {
  const unavailable = item.available === false || item.isAvailable === false;

  return (
    <div className={`menuCard ${unavailable ? "menuCard--disabled" : ""}`}>
      <div className="menuCard__left">
        <div className="menuCard__header">
          <div className="menuCard__name">{item.name}</div>
          <div className="menuCard__cat">{item.category || "OSTALO"}</div>
        </div>

        {item.description ? <div className="menuCard__desc">{item.description}</div> : null}
      </div>

      <div className="menuCard__right">
        <div className="menuCard__price">{Number(item.price || 0).toFixed(2)} KM</div>

        <button className="btn btn--primary menuCard__btn" onClick={onAdd} disabled={unavailable}>
          {unavailable ? "Nije dostupno" : "Dodaj"}
        </button>
      </div>
    </div>
  );
}
