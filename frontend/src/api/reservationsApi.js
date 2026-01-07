import { request } from "./http";

export const reservationsApi = {
  create: (payload) =>
    request("/reservations", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  my: () => request("/reservations/my"),

  list: () => request("/reservations"),

  updateStatus: (id, status) =>
    request(`/reservations/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),

  delete: (id) =>
    request(`/reservations/${id}`, {
      method: "DELETE",
    }),
};
