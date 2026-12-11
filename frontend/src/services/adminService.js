import api from "./api";

const adminService = {
  getDashboard: async () => {
    const { data } = await api.get("/admin/dashboard/");
    return data;
  },
  getUsers: async (params = {}) => {
    const { data } = await api.get("/admin/users/", { params });
    return data;
  },
  getUserById: async (id) => {
    const { data } = await api.get(`/admin/users/${id}/`);
    return data;
  },
  toggleUserActive: async (id) => {
    const { data } = await api.patch(`/admin/users/${id}/toggle-active/`);
    return data;
  },
  getOrders: async (params = {}) => {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(
        ([, val]) => val !== "" && val !== null && val !== undefined
      )
    );
    const { data } = await api.get("/admin/orders/", { params: cleanParams });
    return data;
  },
  getOrderById: async (id) => {
    const { data } = await api.get(`/admin/orders/${id}/`);
    return data;
  },
  updateOrderStatus: async (id, status) => {
    const { data } = await api.patch(`/admin/orders/${id}/status/`, { status });
    return data;
  },
  cancelOrder: async (id) => {
    const { data } = await api.post(`/admin/orders/${id}/cancel/`);
    return data;
  },
};

export default adminService;
