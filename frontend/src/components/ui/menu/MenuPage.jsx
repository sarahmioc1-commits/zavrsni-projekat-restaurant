import { useEffect, useMemo, useState } from "react";
import { menuApi } from "../../../api/menuApi";
import "./MenuPage.css";

const LABELS = {
  PIZZA: "Pizza",
  "ROŠTILJ": "Grill",
  PASTA: "Pasta",
  SALATA: "Salads",
  DESERT: "Desserts",
  "PIĆE": "Drinks",
  OSTALO: "Other",
};

function safeNumber(n, fallback = 0) {
  const x = Number(n);
  return Number.isFinite(x) ? x : fallback;
}

function isPopular(item) {
  const tags = Array.isArray(item.tags) ? item.tags.map((t) => String(t).toLowerCase()) : [];
  return (
    item.popular === true ||
    item.isPopular === true ||
    tags.includes("popularno") ||
    tags.includes("popular")
  );
}

function normalizeCategory(cat) {
  const c = (cat || "OSTALO").toString().trim();
  return c || "OSTALO";
}

function categoryLabel(cat) {
  return LABELS[cat] ?? cat;
}

/**
 * ✅ Fix for Vite base path:
 * - if imageUrl is "/menu/pizza/..." -> becomes `${BASE_URL}menu/pizza/...`
 * - if it is already http(s) -> keep as is
 */
function resolvePublicUrl(url) {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;

  const base = (import.meta.env.BASE_URL || "/").replace(/\/+$/, ""); // "" or "/something"
  if (url.startsWith("/")) return `${base}${url}`;
  return `${base}/${url}`;
}

function SearchIcon(props) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path
        fill="currentColor"
        d="M10 4a6 6 0 104.472 10.03l4.249 4.25a1 1 0 001.414-1.415l-4.25-4.249A6 6 0 0010 4zm0 2a4 4 0 110 8 4 4 0 010-8z"
      />
    </svg>
  );
}

function StarIcon(props) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path
        fill="currentColor"
        d="M12 17.27l-5.18 3.05 1.39-5.98L3 9.24l6.09-.52L12 3l2.91 5.72L21 9.24l-5.21 5.1 1.39 5.98L12 17.27z"
      />
    </svg>
  );
}

function BagIcon(props) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path
        fill="currentColor"
        d="M7 7V6a5 5 0 0110 0v1h3a1 1 0 011 1l-1 12a2 2 0 01-2 2H6a2 2 0 01-2-2L3 8a1 1 0 011-1h3zm2 0h6V6a3 3 0 00-6 0v1zm-1 5a1 1 0 102 0 1 1 0 10-2 0zm6 0a1 1 0 102 0 1 1 0 10-2 0z"
      />
    </svg>
  );
}

export default function MenuPage({ onAddToCart, pushToast }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // track broken images so we don't keep retrying
  const [broken, setBroken] = useState({}); // { [key]: true }

  useEffect(() => {
    (async () => {
      try {
        const data = await menuApi.list();
        setItems(Array.isArray(data) ? data : []);
      } catch {
        pushToast?.("error", "Error loading the menu.");
        setItems([]);
      } finally {
        setLoading(false);
      }
    })();
  }, [pushToast]);

  const categories = useMemo(() => {
    const set = new Set(items.map((i) => normalizeCategory(i.category)));
    const list = Array.from(set);

    const preferred = ["PIZZA", "ROŠTILJ", "PASTA", "SALATA", "DESERT", "PIĆE", "OSTALO"];
    list.sort((a, b) => {
      const ia = preferred.indexOf(a);
      const ib = preferred.indexOf(b);
      if (ia === -1 && ib === -1) return a.localeCompare(b, "bs");
      if (ia === -1) return 1;
      if (ib === -1) return -1;
      return ia - ib;
    });

    return [{ id: "all", name: "All" }].concat(
      list.map((cat) => ({ id: cat, name: categoryLabel(cat) }))
    );
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return items
      .filter((item) => {
        const cat = normalizeCategory(item.category);
        const matchesCategory = selectedCategory === "all" || cat === selectedCategory;

        if (!q) return matchesCategory;

        const name = (item.name || "").toLowerCase();
        const desc = (item.description || "").toLowerCase();
        return matchesCategory && (name.includes(q) || desc.includes(q));
      })
      .sort((a, b) => {
        const pa = isPopular(a) ? 1 : 0;
        const pb = isPopular(b) ? 1 : 0;
        if (pa !== pb) return pb - pa;
        return String(a.name || "").localeCompare(String(b.name || ""), "bs");
      });
  }, [items, searchQuery, selectedCategory]);

  if (loading) {
    return (
      <div className="ff-menuPage">
        <div className="ff-menuWrap">
          <p className="ff-menuLoading">Loading menu...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="ff-menuPage">
      <div className="ff-menuWrap">
        {/* Header */}
        <div className="ff-menuHeader">
          <h1 className="ff-menuTitle">
            Our <span>Menu</span>
          </h1>
          <p className="ff-menuSubtitle">
            Discover our carefully curated selection of dishes made with the finest ingredients
          </p>
        </div>

        {/* Search */}
        <div className="ff-searchRow">
          <div className="ff-search">
            <SearchIcon className="ff-searchIcon" />
            <input
              className="ff-searchInput"
              type="text"
              placeholder="Search for dishes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Categories */}
        <div className="ff-cats">
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedCategory(c.id)}
              className={`ff-catPill ${selectedCategory === c.id ? "is-active" : ""}`}
            >
              {c.name}
            </button>
          ))}
        </div>

        {/* Grid */}
        <div className="ff-grid">
          {filteredItems.map((item) => {
            const price = safeNumber(item.price, 0).toFixed(2);
            const popular = isPopular(item);
            const rating = item.rating ?? item.avgRating ?? item.stars;
            const hasRating = Number.isFinite(Number(rating));
            const unavailable = item.available === false || item.isAvailable === false;

            const key = item._id || item.id || item.name;
            const imgSrc = resolvePublicUrl(item.imageUrl);

            return (
              <article key={key} className={`ff-card ${unavailable ? "is-disabled" : ""}`}>
                <div className="ff-cardMedia">
                  {item.imageUrl && !broken[key] ? (
                    <img
                      className="ff-cardImg"
                      src={imgSrc}
                      alt={item.name || "Menu item"}
                      loading="lazy"
                      onError={() => setBroken((prev) => ({ ...prev, [key]: true }))}
                    />
                  ) : (
                    <div className="ff-cardImg ff-cardImg--ph" aria-hidden="true" />
                  )}

                  {/* ✅ Popular badge ONLY inside card, never outside */}
                  {popular ? (
                    <div className="ff-badge">
                      <span>Popular</span>
                    </div>
                  ) : null}
                </div>

                <div className="ff-cardBody">
                  <div className="ff-cardTop">
                    <h3 className="ff-cardTitle">{item.name}</h3>

                    {hasRating ? (
                      <div className="ff-rating" title="Rating">
                        <StarIcon className="ff-star" />
                        <span>{Number(rating).toFixed(1)}</span>
                      </div>
                    ) : null}
                  </div>

                  {item.description ? (
                    <p className="ff-cardDesc">{item.description}</p>
                  ) : (
                    <p className="ff-cardDesc ff-cardDesc--empty"> </p>
                  )}

                  <div className="ff-cardBottom">
                    <div className="ff-price">{price} KM</div>

                    <button
                      type="button"
                      className="ff-addBtn"
                      onClick={() => onAddToCart?.(item)}
                      disabled={unavailable}
                    >
                      <BagIcon className="ff-bag" />
                      <span>{unavailable ? "Not available" : "Add to Cart"}</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {filteredItems.length === 0 ? (
          <div className="ff-empty">
            <p>No dishes found matching your search.</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
