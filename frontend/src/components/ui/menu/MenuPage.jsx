import { useEffect, useMemo, useState } from "react";
import { menuApi } from "../../../api/menuApi";
import MenuFilters from "./MenuFilters";
import MenuCard from "./MenuCard";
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
  const [sortBy, setSortBy] = useState("POPULAR"); // POPULAR/PRICE_ASC/PRICE_DESC/NAME

  useEffect(() => {
    (async () => {
      try {
        const data = await menuApi.list();
        setItems(Array.isArray(data) ? data : []);
      } catch (e) {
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
      list = list.filter((i) => {
        const n = (i.name || "").toLowerCase();
        const d = (i.description || "").toLowerCase();
        return n.includes(q) || d.includes(q);
      });
    }

    if (category !== "SVE") list = list.filter((i) => (i.category || "OSTALO") === category);

    if (sortBy === "PRICE_ASC") list.sort((a, b) => (a.price || 0) - (b.price || 0));
    if (sortBy === "PRICE_DESC") list.sort((a, b) => (b.price || 0) - (a.price || 0));
    if (sortBy === "NAME")
      list.sort((a, b) => String(a.name || "").localeCompare(String(b.name || ""), "bs"));

    return list;
  }, [items, query, category, sortBy]);

  const grouped = useMemo(() => {
    if (category !== "SVE") {
      const cat = category || "OSTALO";
      return [
        {
          cat,
          label: CATEGORY_LABELS[cat] ?? cat,
          items: filtered,
        },
      ];
    }

    const groups = CATEGORY_ORDER.map((cat) => ({
      cat,
      label: CATEGORY_LABELS[cat] ?? cat,
      items: filtered.filter((i) => (i.category || "OSTALO") === cat),
    })).filter((g) => g.items.length > 0);

    const known = new Set(CATEGORY_ORDER);
    const extraCats = Array.from(new Set(filtered.map((i) => i.category).filter(Boolean))).filter(
      (c) => !known.has(c)
    );

    for (const c of extraCats) {
      const extraItems = filtered.filter((i) => i.category === c);
      if (extraItems.length) {
        groups.push({ cat: c, label: CATEGORY_LABELS[c] ?? c, items: extraItems });
      }
    }

    return groups;
  }, [filtered, category]);

  if (loading) return <p>Učitavanje menija...</p>;

  return (
    <div className="card">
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

      {filtered.length === 0 ? <p className="muted">Nema stavki u meniju.</p> : null}

      {/* SEKCIJE JEDNA ISPOD DRUGE + LISTA STAVKI */}
      {grouped.map((group) => (
        <section key={group.cat} className="menu-section">
          <div className="menu-section-header">
            <h3 className="menu-section-title">{group.label}</h3>
            <span className="menu-section-count">{group.items.length} stavki</span>
          </div>

          {/* umjesto grid -> lista */}
          <div className="menu-list">
            {group.items.map((item) => (
              <MenuCard key={item._id} item={item} onAdd={() => onAddToCart(item)} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
