import { useEffect, useMemo, useState } from "react";
import Modal from "../Modal.jsx";
import "./AddToCartModal.css";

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
      <div className="atc">
        <div className="atc-row">
          <label className="atc-label" htmlFor="atc-qty">
            Quantity
          </label>
          <input
            id="atc-qty"
            type="number"
            min={1}
            value={qty}
            onChange={(e) => setQty(Math.max(1, Number(e.target.value || 1)))}
            className="input atc-input"
          />
        </div>

        {hasAddons && (
          <div className="atc-block">
          <div className="atc-title">Add-ons</div>
            <div className="atc-addons">
              {item.addons.map((a) => (
                <label key={a.name} className="atc-addon">
                  <input
                    className="atc-check"
                    type="checkbox"
                    checked={!!selected[a.name]}
                    onChange={() => toggleAddon(a.name)}
                  />
                  <span className="atc-addon__name">{a.name}</span>
                  <span className="atc-price">{Number(a.price || 0).toFixed(2)} KM</span>
                </label>
              ))}
            </div>
          </div>
        )}

        <div className="atc-block">
          <div className="atc-title">Notes / allergies</div>
          <textarea
            rows={3}
            placeholder="e.g. no onion, nut allergy, no sauce..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="input atc-textarea"
          />
        </div>

        <div className="atc-actions">
          <button className="btn" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn--primary" onClick={submit}>
            Add to cart
          </button>
        </div>
      </div>
    </Modal>
  );
}
