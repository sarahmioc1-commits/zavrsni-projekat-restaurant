import { useState } from "react";

export default function ReservationForm({ onSubmit, onCancel }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [peopleCount, setPeopleCount] = useState(2);
  const [notes, setNotes] = useState("");

  const canSubmit =
    name.trim().length >= 2 &&
    phone.trim().length >= 6 &&
    date &&
    time &&
    peopleCount >= 1;

  const submit = () => {
    if (!canSubmit) return;

    onSubmit({
      name: name.trim(),
      phone: phone.trim(),
      dateTime: new Date(`${date}T${time}`).toISOString(),
      peopleCount,
      notes: notes.trim(),
    });
  };

  return (
    <div>
      <div className="formGrid2">
        <input
          className="input"
          placeholder="Ime i prezime"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input
          className="input"
          placeholder="Telefon"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
      </div>

      <div className="formGrid2" style={{ marginTop: 12 }}>
        <input
          type="date"
          className="input"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />

        <input
          type="time"
          className="input"
          value={time}
          onChange={(e) => setTime(e.target.value)}
        />
      </div>

      <div style={{ marginTop: 12 }}>
        <input
          type="number"
          min="1"
          className="input"
          placeholder="Broj osoba"
          value={peopleCount}
          onChange={(e) => setPeopleCount(Number(e.target.value))}
        />
      </div>

      <div style={{ marginTop: 12 }}>
        <textarea
          className="input"
          rows={3}
          placeholder="Napomena (opcionalno)"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>

      <div
        style={{
          marginTop: 16,
          display: "flex",
          justifyContent: "flex-end",
          gap: 10,
        }}
      >
        <button className="btn" onClick={onCancel}>
          Zatvori
        </button>

        <button
          className="btn btn--primary"
          disabled={!canSubmit}
          onClick={submit}
        >
          Pošalji rezervaciju
        </button>
      </div>
    </div>
  );
}
