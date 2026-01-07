export default function Container({ children }) {
  return (
    <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
      {children}
    </div>
  );
}
