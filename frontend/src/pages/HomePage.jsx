import { useEffect, useState } from "react";
import { ArrowRight, ShieldCheck, Sparkles, Truck } from "lucide-react";
import { Link } from "react-router-dom";
import AlertMessage from "../components/AlertMessage";
import LoadingSpinner from "../components/LoadingSpinner";
import ProductCard from "../components/ProductCard";
import productService from "../services/productService";
import { getApiErrorMessage } from "../utils/formatters";

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        setLoading(true);
        const [prodRes, catRes] = await Promise.all([
          productService.getProducts({ ordering: "-created_at", page_size: 8 }),
          productService.getCategories(),
        ]);
        setProducts(prodRes.results || []);
        setCategories(Array.isArray(catRes) ? catRes : catRes.results || []);
      } catch (err) {
        setAlert({
          type: "error",
          message: getApiErrorMessage(err, "Failed to load store data."),
        });
      } finally {
        setLoading(false);
      }
    };
    loadHomeData();
  }, []);

  return (
    <div className="space-y-12">
      {/* Hero Banner */}
      <section className="overflow-hidden rounded-2xl bg-gradient-to-r from-[#e40046] to-[#b50036] px-6 py-12 text-white shadow-lg sm:px-12 sm:py-16">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide">
            <Sparkles className="h-3.5 w-3.5" />
            Snapdeal Deals &amp; New Arrivals
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">
            Everyday Essentials, Great Value.
          </h1>
          <p className="mt-4 text-base text-rose-100 sm:text-lg">
            Browse curated electronics, apparel, homeware, and fitness gear on Snapdeal.
            Add items to your cart and place orders in seconds.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-[#e40046] shadow hover:bg-rose-50"
            >
              Shop All Products
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Highlights */}
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5">
          <div className="rounded-lg bg-[#fff0f4] p-3 text-[#e40046]">
            <Truck className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">Fast Order Processing</h3>
            <p className="text-sm text-slate-500">Real-time stock updates &amp; tracking</p>
          </div>
        </div>
        <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5">
          <div className="rounded-lg bg-emerald-50 p-3 text-emerald-600">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">Instant Checkout</h3>
            <p className="text-sm text-slate-500">One-click order placement, no payment needed</p>
          </div>
        </div>
        <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5">
          <div className="rounded-lg bg-amber-50 p-3 text-amber-600">
            <Sparkles className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">Save Your Favorites</h3>
            <p className="text-sm text-slate-500">Build a personal wishlist anytime</p>
          </div>
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900">Shop by Category</h2>
            <Link
              to="/products"
              className="text-sm font-medium text-[#e40046] hover:underline"
            >
              View all
            </Link>
          </div>
          <div className="flex flex-wrap gap-3">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/products?category=${cat.id}`}
                className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-xs transition hover:border-[#ffb3c9] hover:bg-[#fff0f4] hover:text-[#e40046]"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Latest Products */}
      <section>
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-900">Latest Products</h2>
          <Link
            to="/products"
            className="inline-flex items-center gap-1 text-sm font-medium text-[#e40046] hover:underline"
          >
            Browse catalog
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <AlertMessage
          type={alert?.type}
          message={alert?.message}
          onClose={() => setAlert(null)}
        />

        {loading ? (
          <LoadingSpinner label="Loading products..." />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onNotify={setAlert}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
