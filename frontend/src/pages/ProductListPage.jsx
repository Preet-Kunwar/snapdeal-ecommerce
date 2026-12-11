import { useCallback, useEffect, useState } from "react";
import { PackageSearch, SlidersHorizontal } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import AlertMessage from "../components/AlertMessage";
import EmptyState from "../components/EmptyState";
import LoadingSpinner from "../components/LoadingSpinner";
import Pagination from "../components/Pagination";
import ProductCard from "../components/ProductCard";
import productService from "../services/productService";
import { getApiErrorMessage } from "../utils/formatters";

export default function ProductListPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);

  const page = Number(searchParams.get("page") || 1);
  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";
  const brand = searchParams.get("brand") || "";
  const minPrice = searchParams.get("min_price") || "";
  const maxPrice = searchParams.get("max_price") || "";
  const inStock = searchParams.get("in_stock") || "";
  const ordering = searchParams.get("ordering") || "-created_at";

  const [searchInput, setSearchInput] = useState(search);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  useEffect(() => {
    const loadFilters = async () => {
      try {
        const [catData, brandData] = await Promise.all([
          productService.getCategories(),
          productService.getBrands(),
        ]);
        setCategories(Array.isArray(catData) ? catData : catData.results || []);
        setBrands(brandData);
      } catch {
        // Non-blocking filter metadata failure
      }
    };
    loadFilters();
  }, []);

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      const data = await productService.getProducts({
        page,
        page_size: 8,
        search,
        category,
        brand,
        min_price: minPrice,
        max_price: maxPrice,
        in_stock: inStock,
        ordering,
      });
      setProducts(data.results || []);
      setTotalCount(data.count || 0);
    } catch (err) {
      setAlert({
        type: "error",
        message: getApiErrorMessage(err, "Failed to load products."),
      });
    } finally {
      setLoading(false);
    }
  }, [page, search, category, brand, minPrice, maxPrice, inStock, ordering]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const updateFilter = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    if (key !== "page") {
      next.set("page", "1");
    }
    setSearchParams(next);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateFilter("search", searchInput.trim());
  };

  const resetAllFilters = () => {
    setSearchInput("");
    setSearchParams({});
  };

  return (
    <div>
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">All Products</h1>
          <p className="text-sm text-slate-500">
            Showing {products.length} of {totalCount} product(s)
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label htmlFor="sort-select" className="text-sm font-medium text-slate-600">
            Sort by:
          </label>
          <select
            id="sort-select"
            value={ordering}
            onChange={(e) => updateFilter("ordering", e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#e40046] focus:outline-none"
          >
            <option value="-created_at">Newest First</option>
            <option value="price">Price: Low to High</option>
            <option value="-price">Price: High to Low</option>
          </select>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-4">
        {/* Filter Sidebar */}
        <aside className="h-fit rounded-xl border border-slate-200 bg-white p-5 lg:col-span-1">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-semibold text-slate-900">
              <SlidersHorizontal className="h-4 w-4 text-[#e40046]" />
              Filters
            </h2>
            <button
              type="button"
              onClick={resetAllFilters}
              className="text-xs font-medium text-[#e40046] hover:underline"
            >
              Reset all
            </button>
          </div>

          <div className="space-y-4">
            {/* Search */}
            <form onSubmit={handleSearchSubmit}>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                Search
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Keyword..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-[#e40046] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#c4003c]"
                >
                  Go
                </button>
              </div>
            </form>

            {/* Category */}
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => updateFilter("category", e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Brand */}
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                Brand
              </label>
              <select
                value={brand}
                onChange={(e) => updateFilter("brand", e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">All Brands</option>
                {brands.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            {/* Price Range */}
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                Price Range ($)
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min="0"
                  placeholder="Min"
                  value={minPrice}
                  onChange={(e) => updateFilter("min_price", e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                />
                <input
                  type="number"
                  min="0"
                  placeholder="Max"
                  value={maxPrice}
                  onChange={(e) => updateFilter("max_price", e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                />
              </div>
            </div>

            {/* Availability */}
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                Availability
              </label>
              <select
                value={inStock}
                onChange={(e) => updateFilter("in_stock", e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">All Items</option>
                <option value="true">In Stock Only</option>
                <option value="false">Out of Stock</option>
              </select>
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-3">
          <AlertMessage
            type={alert?.type}
            message={alert?.message}
            onClose={() => setAlert(null)}
          />

          {loading ? (
            <LoadingSpinner label="Loading products..." />
          ) : products.length === 0 ? (
            <EmptyState
              icon={PackageSearch}
              title="No products match your filters"
              description="Try clearing your search or adjusting price and category filters."
            />
          ) : (
            <>
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onNotify={setAlert}
                  />
                ))}
              </div>
              <Pagination
                currentPage={page}
                totalCount={totalCount}
                pageSize={8}
                onPageChange={(newPage) => updateFilter("page", String(newPage))}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
