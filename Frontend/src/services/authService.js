import api from "./api";

export const authService = {
  register: (payload) => api.post("/auth/register", payload),
  login: (payload) => api.post("/auth/login", payload),
  logout: () => api.post("/auth/logout"),
  forgotPassword: (email) => api.post("/auth/forgot-password", { email }),
  getCurrentUser: () => api.get("/users/me"),
  updateProfile: (payload) => api.patch("/users/me", payload),
  enableProviderRole: (payload) => api.post("/providers/register", payload),
};