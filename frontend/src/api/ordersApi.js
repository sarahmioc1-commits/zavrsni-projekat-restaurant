import { request } from "./http";

export const ordersApi = {
  // GET sve narudžbe (admin)
  list: () => request("/orders"),

  // GET moje narudžbe (ulogovani korisnik)
  my: () => request("/orders/my"),

  // POST nova narudžba (korisnik)
  create: async (payload) => {
    const data = await request("/orders", {
      method: "POST",
      body: JSON.stringify(payload),
    });

    // ✅ safety: podrži oba formata
    // - direktno order
    // - { order: order }
    return data?.order ?? data;
  },

  // PATCH promjena statusa (admin)
  updateStatus: (id, status) =>
    request(`/orders/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),

  // DELETE narudžba (admin)
  delete: (id) =>
    request(`/orders/${id}`, {
      method: "DELETE",
    }),
};
