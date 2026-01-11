import { useEffect, useMemo, useState } from "react";
import Container from "../components/layout/Container.jsx";
import { ArrowRight, Clock, MapPin, Phone, Mail, Star, Utensils } from "lucide-react";
import { menuApi } from "../api/menuApi.js";
import "./HomePage.css";

export default function HomePage({
  onGoMenu,
  onOpenReservation,
  aboutRef,
  contactRef,
  onAddToCart,
}) {
  const HERO_IMAGE =
    "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=2000&q=80";

  const [menuItems, setMenuItems] = useState([]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await menuApi.list();
        if (active) setMenuItems(Array.isArray(data) ? data : []);
      } catch {
        if (active) setMenuItems([]);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const resolvePublicUrl = (url) => {
    if (!url) return "";
    if (url.startsWith("http://") || url.startsWith("https://")) return url;

    const base = (import.meta.env.BASE_URL || "/").replace(/\/+$/, "");
    if (url.startsWith("/")) return `${base}${url}`;
    return `${base}/${url}`;
  };

  // 🔥 OVDJE SU IZMJENE
  const fallbackDishes = [
    {
      id: 1,
      name: "Capricciosa",
      category: "Pizza",
      price: "14 KM",
      image:
        "https://images.unsplash.com/photo-1672856398893-2fb52d807874?auto=format&fit=crop&w=1200&q=80",
      rating: 4.8,
    },
    {
      id: 2,
      name: "Bolognese",
      category: "Pasta",
      price: "13.5 KM",
      image:
        "https://images.unsplash.com/photo-1676300184847-4ee4030409c0?auto=format&fit=crop&w=1200&q=80",
      rating: 4.9,
    },
    {
      id: 3,
      name: "Cezar salata",
      category: "Salata",
      price: "11 KM",
      image:
        "https://images.unsplash.com/photo-1604909052743-94e838986d24?auto=format&fit=crop&w=1200&q=80",
      rating: 4.7,
    },
  ];

  const featuredDishes = useMemo(() => {
    if (!menuItems.length) return fallbackDishes;

    const picked = menuItems.slice(0, 3);
    return picked.map((item, index) => ({
      id: item._id || item.id || index + 1,
      name: item.name || "Dish",
      category: item.category || "Dish",
      price: `${Number(item.price || 0).toFixed(2)} KM`,
      image: resolvePublicUrl(item.imageUrl),
      rating: Number(item.rating || item.avgRating || item.stars || 4.8),
      _raw: item,
    }));
  }, [menuItems]);

  return (
    <>
      {/* HERO */}
      <section className="promoHero promoHero--center">
        <div
          className="promoHero__bgImage"
          style={{ backgroundImage: `url(${HERO_IMAGE})` }}
        />
        <div className="promoHero__bgOverlay" />

        <Container>
          <div className="heroCenter">
            <div className="heroPill">MODERN FOOD EXPERIENCE</div>

            <h1 className="heroTitle">
              <span className="heroTitle__best">Where Great Food Flows</span>
            </h1>

            <p className="heroSubtitle">
              Order, reserve, and enjoy your favorite meals — all in one place.
            </p>

            <div className="heroBtns">
              <button
                type="button"
                className="heroBtn heroBtn--fill"
                onClick={onGoMenu}
              >
                VIEW MENU
                <ArrowRight className="heroBtn__icon" />
              </button>

              <button
                type="button"
                className="heroBtn heroBtn--outline"
                onClick={onOpenReservation}
              >
                RESERVE A TABLE
              </button>
            </div>
          </div>
        </Container>
      </section>

      {/* FEATURES */}
      <section className="featuresBand">
        <Container>
          <div className="featuresGrid">
            <div className="featureCard">
              <div className="featureIcon">
                <Utensils />
              </div>
              <h3 className="featureTitle">Premium Quality</h3>
              <p className="featureText">
                Fresh ingredients sourced daily from local farms
              </p>
            </div>

            <div className="featureCard">
              <div className="featureIcon">
                <Clock />
              </div>
              <h3 className="featureTitle">Fast Service</h3>
              <p className="featureText">
                Quick preparation without compromising quality
              </p>
            </div>

            <div className="featureCard">
              <div className="featureIcon">
                <MapPin />
              </div>
              <h3 className="featureTitle">Great Location</h3>
              <p className="featureText">
                Prime spot in the city center with parking
              </p>
            </div>
          </div>
        </Container>
      </section>

      {/* ABOUT */}
      <section ref={aboutRef} className="aboutBand">
        <Container>
          <div className="aboutGrid">
            <div className="aboutText">
              <p className="aboutEyebrow">ABOUT</p>
              <h2 className="aboutTitle">
                ForkFlow is a modern restaurant that blends flavor, rhythm, and style.
              </h2>
              <p className="aboutLead">
                We cook with local ingredients, serve fast, and care about every detail
                from the first bite to the last coffee.
              </p>
              <p className="aboutBody">
                Our menu changes seasonally, but our signature stays the same: a warm
                atmosphere, honest cooking, and an experience to remember.
              </p>
            </div>

            <div className="aboutCards">
              <div className="aboutCard">
                <span className="aboutStat">2019</span>
                <span className="aboutLabel">Opened</span>
              </div>
              <div className="aboutCard">
                <span className="aboutStat">4.9</span>
                <span className="aboutLabel">Average rating</span>
              </div>
              <div className="aboutCard">
                <span className="aboutStat">50+</span>
                <span className="aboutLabel">Food and drinks</span>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* SIGNATURE DISHES */}
      <section className="signatureBand">
        <Container>
          <div className="signatureHead">
            <h2 className="signatureTitle">
              Our Signature <span>Dishes</span>
            </h2>
            <p className="signatureSub">
              Crafted with passion, served with excellence
            </p>
          </div>

          <div className="signatureGrid">
            {featuredDishes.map((dish) => (
              <div
                key={dish.id}
                className="dishCard"
                onClick={onGoMenu}
                role="button"
                tabIndex={0}
              >
                <div
                  className="dishImg"
                  style={{ backgroundImage: `url(${dish.image})` }}
                />
                <div className="dishBody">
                  <div className="dishTop">
                    <span className="dishCategory">{dish.category}</span>
                    <span className="dishRating">
                      <Star className="dishStar" />
                      {dish.rating}
                    </span>
                  </div>

                  <h3 className="dishName">{dish.name}</h3>

                  <div className="dishBottom">
                    <span className="dishPrice">{dish.price}</span>
                    <button
                      type="button"
                      className="dishBtn"
                      onClick={(e) => {
                        e.stopPropagation();
                        onAddToCart?.(dish._raw || dish);
                      }}
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="signatureCta">
            <button
              type="button"
              className="heroBtn heroBtn--fill"
              onClick={onGoMenu}
            >
              VIEW FULL MENU
              <ArrowRight className="heroBtn__icon" />
            </button>
          </div>
        </Container>
      </section>

      {/* CTA */}
      <section className="ctaBand">
        <Container>
          <div className="ctaInner">
            <h2 className="ctaTitle">Ready to Experience ForkFlow?</h2>
            <p className="ctaText">
              Book your table now and enjoy an unforgettable dining experience
            </p>
            <button
              type="button"
              className="ctaBtn"
              onClick={onOpenReservation}
            >
              MAKE A RESERVATION
              <ArrowRight className="heroBtn__icon" />
            </button>
          </div>
        </Container>
      </section>

      {/* CONTACT */}
      <section ref={contactRef} className="contactBand">
        <Container>
          <div className="contactHead">
            <p className="contactEyebrow">CONTACT</p>
            <h2 className="contactTitle">Stay in touch with the ForkFlow team</h2>
            <p className="contactSubtitle">
              Reservations, questions, or catering? Reach out anytime.
            </p>
          </div>

          <div className="contactGrid">
            <div className="contactCard">
              <div className="contactCard__title">
                <Clock className="contactIcon" />
                <span>Opening Hours</span>
              </div>
              <div className="contactRows">
                <div className="contactRow">
                  <span>Monday - Thursday</span>
                  <span>12:00 PM - 10:00 PM</span>
                </div>
                <div className="contactRow">
                  <span>Friday - Saturday</span>
                  <span>12:00 PM - 11:00 PM</span>
                </div>
                <div className="contactRow">
                  <span>Sunday</span>
                  <span>12:00 PM - 9:00 PM</span>
                </div>
              </div>
            </div>

            <div className="contactCard">
              <div className="contactCard__title">
                <Phone className="contactIcon" />
                <span>Contact Us</span>
              </div>
              <div className="contactList">
                <div className="contactItem">
                  <Phone className="contactIcon contactIcon--small" />
                  <div>
                    <p className="contactItem__main">+387 33 555 401</p>
                    <p className="contactItem__sub">Quick reservations and questions</p>
                  </div>
                </div>
                <div className="contactItem">
                  <Phone className="contactIcon contactIcon--small" />
                  <div>
                    <p className="contactItem__main">+387 33 555 402</p>
                    <p className="contactItem__sub">Catering and private events</p>
                  </div>
                </div>
                <div className="contactItem">
                  <Mail className="contactIcon contactIcon--small" />
                  <div>
                    <p className="contactItem__main">reservations@forkflow.com</p>
                    <p className="contactItem__sub">Email for inquiries and reservations</p>
                  </div>
                </div>
                <div className="contactItem">
                  <MapPin className="contactIcon contactIcon--small" />
                  <div>
                    <p className="contactItem__main">Marsala Tita 21, Sarajevo</p>
                    <p className="contactItem__sub">City center, parking nearby</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
