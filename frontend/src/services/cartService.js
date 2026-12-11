import api from "./api";

const cartService = {
  getCart: async () => {
    const { data } = await api.get("/cart/");
    return data;
  },
  addItem: async (productId, quantity = 1) => {
    const { data } = await api.post("/cart/items/", {
      product_id: productId,
      quantity,
    });
    return data;
  },
  updateItemQuantity: async (itemId, quantity) => {
    const { data } = await api.patch(`/cart/items/${itemId}/`, { quantity });
    return data;
  },
  removeItem: async (itemId) => {
    const { data } = await api.delete(`/cart/items/${itemId}/`);
    return data;
  },
  clearCart: async () => {
    const { data } = await api.delete("/cart/clear/");
    return data;
  },
};

export default cartService;
