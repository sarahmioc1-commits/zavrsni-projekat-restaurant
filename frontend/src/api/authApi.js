import { request } from "./http";

export const authApi = {
  // postojeći phone login (NE DIRAMO)
  login: (payload) =>
    request("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  // ✅ Google login: backend očekuje { credential }
  loginWithGoogle: ({ idToken }) =>
    request("/auth/google", {
      method: "POST",
      body: JSON.stringify({ credential: idToken }),
    }),
};
