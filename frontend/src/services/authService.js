import api from "./api";

const authService = {
  register: async (payload) => {
    const { data } = await api.post("/auth/register/", payload);
    return data;
  },
  login: async (credentials) => {
    const { data } = await api.post("/auth/login/", credentials);
    return data;
  },
  logout: async (refreshToken) => {
    const { data } = await api.post("/auth/logout/", { refresh: refreshToken });
    return data;
  },
  getProfile: async () => {
    const { data } = await api.get("/auth/profile/");
    return data;
  },
  updateProfile: async (payload) => {
    const { data } = await api.put("/auth/profile/", payload);
    return data;
  },
  changePassword: async (payload) => {
    const { data } = await api.post("/auth/change-password/", payload);
    return data;
  },
};

export default authService;
