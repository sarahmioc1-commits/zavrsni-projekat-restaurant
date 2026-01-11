export const menuApi = {
  async list() {
    const res = await fetch("http://localhost:5001/api/menu", {
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!res.ok) {
      throw new Error("Greška pri učitavanju menija");
    }

    return res.json();
  },
};
