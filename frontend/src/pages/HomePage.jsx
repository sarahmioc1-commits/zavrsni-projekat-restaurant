import { useEffect, useState } from "react";
import Container from "../components/layout/Container.jsx";
import { reviewsApi } from "../api/reviewsApi";
import "./HomePage.css";

export default function HomePage({ onGoMenu, onOpenReservation }) {
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadReviews = async () => {
    try {
      const data = await reviewsApi.list();
      setReviews(Array.isArray(data) ? data : []);
    } catch {
      setReviews([]);
    }
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const submitReview = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await reviewsApi.create({
        rating,
        comment: comment.trim(),
      });
      setComment("");
      setRating(5);
      loadReviews();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section className="hero">
        <div className="hero__overlay" />
        <Container>
          <div className="hero__content hero__content--center">
            <span className="hero__subtitle">Fine dining experience</span>

            <h1 className="hero__title">
              Fresh & <br /> Delicious
            </h1>

            <p className="hero__text">
              Elegantna kuhinja, vrhunski ukusi i nezaboravno iskustvo na jednom
              mjestu.
            </p>

            <div className="hero__actions">
              <button className="btn btn--primary" onClick={onGoMenu}>
                Pogledaj meni
              </button>
            </div>
          </div>
        </Container>
      </section>

      <section className="booking">
        <Container>
          <div className="booking__grid">
            <div className="booking__card">
              <span className="booking__label">Rezervacije</span>
              <h2>Rezervišite svoj sto</h2>

              <p>
                ForkFlow vam omogućava da jednostavno i brzo rezervišete sto za
                ručak, večeru ili posebne prilike. Naš tim će potvrditi
                rezervaciju u najkraćem mogućem roku.
              </p>

              <p>
                Bilo da dolazite u paru, s porodicom ili društvom, potrudićemo se
                da vam obezbijedimo ugodan ambijent i vrhunsku uslugu.
              </p>

              <button className="btn btn--primary" onClick={onOpenReservation}>
                Rezerviši sto
              </button>
            </div>

            <div className="booking__card">
              <h2>Dobro došli u ForkFlow</h2>
              <span className="booking__italic">Umjetnost pripreme hrane</span>

              <p>
                Naša kuhinja kombinuje pažljivo odabrane sastojke, savremene
                tehnike pripreme i tradicionalne recepte. Svako jelo se priprema
                svježe, s posebnom pažnjom na detalje i kvalitet.
              </p>

              <p>
                ForkFlow nije samo restoran – to je mjesto gdje se stvaraju
                uspomene, dijele trenuci i uživa u hrani koja ostavlja utisak.
              </p>
            </div>
          </div>
        </Container>
      </section>

      <section className="reviews">
        <Container>
          <h2>Šta kažu naši gosti</h2>

          {reviews.length === 0 && (
            <p className="reviews__empty">Još nema recenzija.</p>
          )}

          <div className="reviews__grid">
            {reviews.map((r) => (
              <div key={r._id} className="review">
                <strong>{r.user?.name ?? "Gost"}</strong>
                <div className="review__stars">
                  {"★".repeat(r.rating)}
                  {"☆".repeat(5 - r.rating)}
                </div>
                {r.comment && <p>{r.comment}</p>}
              </div>
            ))}
          </div>

          <form className="review__form" onSubmit={submitReview}>
            <select
              className="input"
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
            >
              <option value={5}>5</option>
              <option value={4}>4</option>
              <option value={3}>3</option>
              <option value={2}>2</option>
              <option value={1}>1</option>
            </select>

            <input
              className="input"
              placeholder="Npr. Izuzetno iskustvo..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />

            <button className="btn btn--primary" disabled={submitting}>
              Pošalji recenziju
            </button>
          </form>
        </Container>
      </section>
    </>
  );
}
