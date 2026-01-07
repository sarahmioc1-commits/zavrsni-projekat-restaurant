import { request } from "./http";

export const menuApi = {
  list: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/menu${qs ? `?${qs}` : ""}`);
  },
};
