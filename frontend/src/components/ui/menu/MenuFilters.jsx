export default function MenuFilters({
  query, setQuery,
  categories, category, setCategory,
  sortBy, setSortBy,
  count
}) {
  return (
    <>
      <div style={{
        display: "grid",
        gridTemplateColumns: "1.4fr 0.8fr 0.6fr",
        gap: 10,
        alignItems: "center",
        marginBottom: 12
      }}>
        <input
          className="input"
          placeholder="Pretraži po nazivu ili opisu…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />

        <select className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>

        <select className="input" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          <option value="POPULAR">Popularno</option>
          <option value="PRICE_ASC">Cijena ↑</option>
          <option value="PRICE_DESC">Cijena ↓</option>
          <option value="NAME">Po nazivu</option>
        </select>
      </div>

      <div style={{ color: "var(--muted)", fontSize: 14 }}>
        Prikaz: <b style={{ color: "var(--white)" }}>{count}</b> stavki
      </div>
    </>
  );
}
