import api from "./api";

const orderService = {
  placeOrder: async (payload = {}) => {
    const { data } = await api.post("/orders/place/", payload);
    return data;
  },
  getMyOrders: async (params = {}) => {
    const { data } = await api.get("/orders/", { params });
    return data;
  },
  getOrderById: async (id) => {
    const { data } = await api.get(`/orders/${id}/`);
    return data;
  },
  cancelOrder: async (id) => {
    const { data } = await api.post(`/orders/${id}/cancel/`);
    return data;
  },
};

export default orderService;
