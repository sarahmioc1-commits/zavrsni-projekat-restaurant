import { useEffect, useMemo, useState } from "react";
import { menuApi } from "../../../api/menuApi";
import MenuFilters from "./MenuFilters";
import "./MenuPage.css";

const CATEGORY_ORDER = ["PIZZA", "ROŠTILJ", "PASTA", "SALATA", "DESERT", "PIĆE", "OSTALO"];

const CATEGORY_LABELS = {
  PIZZA: "Pizza",
  "ROŠTILJ": "Roštilj",
  PASTA: "Pasta",
  SALATA: "Salate",
  DESERT: "Deserti",
  "PIĆE": "Piće",
  OSTALO: "Ostalo",
};

export default function MenuPage({ onAddToCart, pushToast }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("SVE");
  const [sortBy, setSortBy] = useState("POPULAR");

  useEffect(() => {
    (async () => {
      try {
        const data = await menuApi.list();
        setItems(Array.isArray(data) ? data : []);
      } catch {
        pushToast("error", "Greška pri učitavanju menija.");
      } finally {
        setLoading(false);
      }
    })();
  }, [pushToast]);

  const categories = useMemo(() => {
    const set = new Set(items.map((i) => i.category).filter(Boolean));
    return ["SVE", ...Array.from(set)];
  }, [items]);

  const filtered = useMemo(() => {
    let list = [...items];
    const q = query.trim().toLowerCase();

    if (q) {
      list = list.filter((i) =>
        (i.name || "").toLowerCase().includes(q) ||
        (i.description || "").toLowerCase().includes(q)
      );
    }

    if (category !== "SVE") {
      list = list.filter((i) => (i.category || "OSTALO") === category);
    }

    if (sortBy === "PRICE_ASC") list.sort((a, b) => (a.price || 0) - (b.price || 0));
    if (sortBy === "PRICE_DESC") list.sort((a, b) => (b.price || 0) - (a.price || 0));
    if (sortBy === "NAME") {
      list.sort((a, b) =>
        String(a.name || "").localeCompare(String(b.name || ""), "bs")
      );
    }

    return list;
  }, [items, query, category, sortBy]);

  const grouped = useMemo(() => {
    if (category !== "SVE") {
      return [{
        cat: category,
        label: CATEGORY_LABELS[category] ?? category,
        items: filtered,
      }];
    }

    return CATEGORY_ORDER
      .map((cat) => ({
        cat,
        label: CATEGORY_LABELS[cat] ?? cat,
        items: filtered.filter((i) => (i.category || "OSTALO") === cat),
      }))
      .filter((g) => g.items.length > 0);
  }, [filtered, category]);

  if (loading) return <p>Učitavanje menija...</p>;

  return (
    <div className="menu-fine">
      <MenuFilters
        query={query}
        setQuery={setQuery}
        categories={categories}
        category={category}
        setCategory={setCategory}
        sortBy={sortBy}
        setSortBy={setSortBy}
        count={filtered.length}
      />

      {grouped.map((group) => (
        <section key={group.cat} className="menu-section-fine">
          <div className="menu-section-head">
            <span className="menu-ornament">✦ ✦ ✦</span>
            <h2>{group.label}</h2>
          </div>

          <div className="menu-columns">
            {group.items.map((item) => (
              <div key={item._id} className="menu-row">
                <div className="menu-row-left">
                  <div className="menu-thumb">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.name} />
                    ) : (
                      <div className="menu-thumb-placeholder" />
                    )}
                  </div>

                  <div className="menu-info">
                    <div className="menu-name">{item.name}</div>
                    {item.description && (
                      <div className="menu-desc">{item.description}</div>
                    )}
                  </div>
                </div>

                <div className="menu-row-right">
                  <div className="menu-price">{item.price?.toFixed(2)} KM</div>
                  <button
                    className="btn btn--primary"
                    onClick={() => onAddToCart(item)}
                  >
                    Dodaj
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
