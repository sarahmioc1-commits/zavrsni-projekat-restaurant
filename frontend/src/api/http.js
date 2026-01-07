let base = import.meta.env.VITE_API_BASE_URL || "http://localhost:5001";

// normalizuj: makni /api ako je već dodan, i makni trailing /
base = base.replace(/\/api\/?$/i, "");
base = base.replace(/\/+$/g, "");

const BASE_URL = `${base}/api`;

export async function request(path, options = {}) {
  const token = localStorage.getItem("token");

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  const text = await res.text();
  let data = null;

  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text; // npr. HTML 404 stranica
  }

  if (!res.ok) {
    // ako backend vrati {message}, pokaži to; inače status
    throw new Error(data?.message || `Request failed (${res.status})`);
  }

  return data;
}
