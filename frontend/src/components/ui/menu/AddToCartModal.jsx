import { useEffect, useMemo, useState } from "react";
import Modal from "../Modal.jsx";

export default function AddToCartModal({ open, item, onClose, onConfirm }) {
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState("");
  const [selected, setSelected] = useState({}); // addonName -> true/false

  useEffect(() => {
    if (!open) return;
    setQty(1);
    setNote("");
    setSelected({});
  }, [open, item?._id]);

  const hasAddons =
    !!item?.addonsEnabled && Array.isArray(item?.addons) && item.addons.length > 0;

  const selectedAddons = useMemo(() => {
    if (!hasAddons) return [];
    return item.addons
      .filter((a) => selected[a.name])
      .map((a) => ({ name: a.name, price: Number(a.price || 0) }));
  }, [hasAddons, item, selected]);

  const addonsSum = selectedAddons.reduce((s, a) => s + Number(a.price || 0), 0);
  const unitPrice = Number(item?.price || 0) + addonsSum;
  const total = unitPrice * Number(qty || 1);

  const toggleAddon = (name) => {
    setSelected((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  const submit = () => {
    if (!item) return;
    onConfirm({
      _id: item._id,
      name: item.name,
      price: Number(item.price || 0),
      qty: Number(qty || 1),
      addons: selectedAddons,
      note: note.trim(),
    });
  };

  if (!open || !item) return null;

  return (
    <Modal
      title={item.name}
      subtitle={`Ukupno: ${total.toFixed(2)} KM`}
      onClose={onClose}
    >
      <div style={{ display: "grid", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <label style={{ minWidth: 70 }}>Količina</label>
          <input
            type="number"
            min={1}
            value={qty}
            onChange={(e) => setQty(Math.max(1, Number(e.target.value || 1)))}
            style={{ width: 90 }}
          />
        </div>

        {hasAddons && (
          <div style={{ display: "grid", gap: 8 }}>
            <div style={{ fontWeight: 600 }}>Prilozi</div>
            <div style={{ display: "grid", gap: 8 }}>
              {item.addons.map((a) => (
                <label
                  key={a.name}
                  style={{ display: "flex", alignItems: "center", gap: 10 }}
                >
                  <input
                    type="checkbox"
                    checked={!!selected[a.name]}
                    onChange={() => toggleAddon(a.name)}
                  />
                  <span style={{ flex: 1 }}>{a.name}</span>
                  <span>{Number(a.price || 0).toFixed(2)} KM</span>
                </label>
              ))}
            </div>
          </div>
        )}

        <div style={{ display: "grid", gap: 6 }}>
          <div style={{ fontWeight: 600 }}>Napomena / alergije</div>
          <textarea
            rows={3}
            placeholder="Npr. bez luka, alergija na orašaste plodove, bez sosa..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
          <button className="btn" onClick={onClose}>
            Odustani
          </button>
          <button className="btn btn--primary" onClick={submit}>
            Dodaj u korpu
          </button>
        </div>
      </div>
    </Modal>
  );
}
