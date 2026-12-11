import api from "./api";

const productService = {
  getProducts: async (params = {}) => {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(
        ([, val]) => val !== "" && val !== null && val !== undefined
      )
    );
    const { data } = await api.get("/products/", { params: cleanParams });
    return data;
  },
  getProductById: async (id) => {
    const { data } = await api.get(`/products/${id}/`);
    return data;
  },
  getBrands: async () => {
    const { data } = await api.get("/products/brands/");
    return data.brands || [];
  },
  getCategories: async () => {
    const { data } = await api.get("/categories/");
    return data;
  },
  createProduct: async (formData) => {
    const { data } = await api.post("/products/", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data;
  },
  updateProduct: async (id, formData) => {
    const { data } = await api.patch(`/products/${id}/`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data;
  },
  deleteProduct: async (id) => {
    await api.delete(`/products/${id}/`);
  },
  createCategory: async (payload) => {
    const { data } = await api.post("/categories/", payload);
    return data;
  },
  updateCategory: async (id, payload) => {
    const { data } = await api.patch(`/categories/${id}/`, payload);
    return data;
  },
  deleteCategory: async (id) => {
    await api.delete(`/categories/${id}/`);
  },
};

export default productService;
