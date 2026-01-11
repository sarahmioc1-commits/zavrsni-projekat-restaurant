import { useState } from "react";
import {
  Calendar,
  Clock,
  Mail,
  MessageSquare,
  Phone,
  User,
  Users,
} from "lucide-react";
import { reservationsApi } from "../../../api/reservationsApi.js";
import "./ReservationForm.css";

export default function ReservationForm({ onSubmit, onCancel }) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    date: "",
    time: "",
    guests: "",
    specialRequests: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const timeSlots = [
    "12:00 PM",
    "12:30 PM",
    "1:00 PM",
    "1:30 PM",
    "2:00 PM",
    "2:30 PM",
    "5:00 PM",
    "5:30 PM",
    "6:00 PM",
    "6:30 PM",
    "7:00 PM",
    "7:30 PM",
    "8:00 PM",
    "8:30 PM",
    "9:00 PM",
    "9:30 PM",
  ];

  const canSubmit =
    formData.name.trim().length >= 2 &&
    formData.phone.trim().length >= 6 &&
    formData.date &&
    formData.time &&
    Number(formData.guests) >= 1;

  const handleChange = (key) => (event) => {
    setFormData((prev) => ({ ...prev, [key]: event.target.value }));
  };

  const to24Hour = (value) => {
    if (!value) return "";
    const match = value.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (!match) return value;
    let hour = Number(match[1]);
    const minute = match[2];
    const meridiem = match[3].toUpperCase();
    if (meridiem === "AM") {
      if (hour === 12) hour = 0;
    } else if (hour !== 12) {
      hour += 12;
    }
    return `${String(hour).padStart(2, "0")}:${minute}`;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!canSubmit || submitting) return;

    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const time24 = to24Hour(formData.time);
      const dateTimeValue = new Date(`${formData.date}T${time24}`);
      if (Number.isNaN(dateTimeValue.getTime())) {
        throw new Error("Invalid time value");
      }

      const payload = {
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        guests: Number(formData.guests),
        dateTime: dateTimeValue.toISOString(),
        note: formData.specialRequests.trim(),
      };

      const reservation = await reservationsApi.create(payload);
      setSuccess("Reservation request submitted. We will confirm shortly.");
      onSubmit?.(reservation);
    } catch (err) {
      setError(err?.message || "Reservation failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rf-wrap">
      <div className="rf-header">
        <h1 className="rf-title">
          Book a <span>Table</span>
        </h1>
        <p className="rf-subtitle">
          Reserve your table at ForkFlow and experience culinary excellence.
        </p>
      </div>

      <div className="rf-grid">
        <div className="rf-card">
          <h2 className="rf-card__title">Reservation Details</h2>

          <form onSubmit={handleSubmit} className="rf-form">
            <div className="rf-field">
              <label className="rf-label" htmlFor="name">
                Full Name *
              </label>
              <div className="rf-inputWrap">
                <User className="rf-icon" />
                <input
                  id="name"
                  type="text"
                  className="input rf-input"
                  placeholder="John Doe"
                  value={formData.name}
                  onChange={handleChange("name")}
                  required
                />
              </div>
            </div>

            <div className="rf-field">
              <label className="rf-label" htmlFor="email">
                Email *
              </label>
              <div className="rf-inputWrap">
                <Mail className="rf-icon" />
                <input
                  id="email"
                  type="email"
                  className="input rf-input"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange("email")}
                  required
                />
              </div>
            </div>

            <div className="rf-field">
              <label className="rf-label" htmlFor="phone">
                Phone Number *
              </label>
              <div className="rf-inputWrap">
                <Phone className="rf-icon" />
                <input
                  id="phone"
                  type="tel"
                  className="input rf-input"
                  placeholder="+1 (555) 000-0000"
                  value={formData.phone}
                  onChange={handleChange("phone")}
                  required
                />
              </div>
            </div>

            <div className="rf-row">
              <div className="rf-field">
                <label className="rf-label" htmlFor="date">
                  Date *
                </label>
                <div className="rf-inputWrap">
                  <Calendar className="rf-icon" />
                  <input
                    id="date"
                    type="date"
                    className="input rf-input"
                    value={formData.date}
                    onChange={handleChange("date")}
                    required
                  />
                </div>
              </div>

              <div className="rf-field">
                <label className="rf-label" htmlFor="guests">
                  Guests *
                </label>
                <div className="rf-inputWrap">
                  <Users className="rf-icon" />
                  <select
                    id="guests"
                    className="input rf-input"
                    value={formData.guests}
                    onChange={handleChange("guests")}
                    required
                  >
                    <option value="">Select</option>
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
                      <option key={num} value={num}>
                        {num} {num === 1 ? "Guest" : "Guests"}
                      </option>
                    ))}
                    <option value="9">9+ Guests</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="rf-field">
              <label className="rf-label" htmlFor="time">
                Preferred Time *
              </label>
              <div className="rf-inputWrap">
                <Clock className="rf-icon" />
                <select
                  id="time"
                  className="input rf-input"
                  value={formData.time}
                  onChange={handleChange("time")}
                  required
                >
                  <option value="">Select time</option>
                  {timeSlots.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="rf-field">
              <label className="rf-label" htmlFor="requests">
                Special Requests (Optional)
              </label>
              <div className="rf-inputWrap rf-inputWrap--textarea">
                <MessageSquare className="rf-icon rf-icon--top" />
                <textarea
                  id="requests"
                  className="input rf-input rf-textarea"
                  placeholder="Dietary restrictions, allergies, special occasions..."
                  value={formData.specialRequests}
                  onChange={handleChange("specialRequests")}
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn--primary rf-submit"
              disabled={!canSubmit || submitting}
            >
              {submitting ? "Submitting..." : "Confirm Reservation"}
            </button>

            {error && <p className="rf-message rf-message--error">{error}</p>}
            {success && <p className="rf-message rf-message--success">{success}</p>}

            <p className="rf-note">
              By submitting this form, you agree to our cancellation policy. We
              will confirm your reservation within 24 hours.
            </p>

            {onCancel && (
              <button type="button" className="rf-cancel" onClick={onCancel}>
                Close
              </button>
            )}
          </form>
        </div>

        <div className="rf-side">
          <div className="rf-card rf-card--side">
            <h3 className="rf-side__title">
              <Clock className="rf-side__icon" />
              Opening Hours
            </h3>
            <div className="rf-hours">
              <div className="rf-hours__row">
                <span>Monday - Thursday</span>
                <span>12:00 PM - 10:00 PM</span>
              </div>
              <div className="rf-hours__row">
                <span>Friday - Saturday</span>
                <span>12:00 PM - 11:00 PM</span>
              </div>
              <div className="rf-hours__row">
                <span>Sunday</span>
                <span>12:00 PM - 9:00 PM</span>
              </div>
            </div>
          </div>

          <div className="rf-card rf-card--side">
            <h3 className="rf-side__title">Contact Us</h3>
            <div className="rf-contact">
              <div className="rf-contact__item">
                <Phone className="rf-side__icon" />
                <div>
                  <p className="rf-contact__main">+1 (555) 123-4567</p>
                  <p className="rf-contact__sub">
                    Call for immediate reservations
                  </p>
                </div>
              </div>
              <div className="rf-contact__item">
                <Mail className="rf-side__icon" />
                <div>
                  <p className="rf-contact__main">reservations@forkflow.com</p>
                  <p className="rf-contact__sub">Email us for inquiries</p>
                </div>
              </div>
            </div>
          </div>

          <div className="rf-card rf-card--notice">
            <h3 className="rf-notice__title">Important Notice</h3>
            <ul className="rf-notice__list">
              <li>Reservations are held for 15 minutes</li>
              <li>Large parties (8+) require a deposit</li>
              <li>24-hour cancellation policy applies</li>
              <li>Same-day bookings: call us directly</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
