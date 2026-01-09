import { request } from "./http";

export const reviewsApi = {
  // GET sve recenzije (javno)
  list: () => request("/reviews"),

  // POST nova recenzija (ulogovan korisnik)
  create: (payload) =>
    request("/reviews", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};
