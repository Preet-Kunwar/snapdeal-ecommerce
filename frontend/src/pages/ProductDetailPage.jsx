import { useEffect, useState } from "react";
import { ArrowLeft, Heart, Minus, Plus, ShoppingCart } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import AlertMessage from "../components/AlertMessage";
import LoadingSpinner from "../components/LoadingSpinner";
import useAuth from "../hooks/useAuth";
import useCart from "../hooks/useCart";
import productService from "../services/productService";
import { formatPrice, getApiErrorMessage } from "../utils/formatters";

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addToCart, toggleWishlist, wishlistIds } = useCart();

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    const loadProduct = async () => {
      try {
        setLoading(true);
        const data = await productService.getProductById(id);
        setProduct(data);
      } catch (err) {
        setAlert({
          type: "error",
          message: getApiErrorMessage(err, "Product not found."),
        });
      } finally {
        setLoading(false);
      }
    };
    loadProduct();
  }, [id]);

  if (loading) return <LoadingSpinner label="Loading product details..." />;

  if (!product) {
    return (
      <div className="rounded-xl bg-white p-8 text-center shadow-xs">
        <AlertMessage type="error" message={alert?.message || "Product not found."} />
        <Link to="/products" className="text-sm font-medium text-[#e40046] hover:underline">
          Back to Products
        </Link>
      </div>
    );
  }

  const canBuy = product.is_available && product.stock > 0;
  const inWishlist = wishlistIds.has(product.id);

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    try {
      setSubmitting(true);
      await addToCart(product.id, quantity);
      setAlert({
        type: "success",
        message: `Added ${quantity} x "${product.name}" to your cart.`,
      });
    } catch (err) {
      setAlert({
        type: "error",
        message: getApiErrorMessage(err, "Could not add item to cart."),
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleWishlist = async () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    try {
      const added = await toggleWishlist(product.id);
      setAlert({
        type: "success",
        message: added ? "Added to your wishlist." : "Removed from your wishlist.",
      });
    } catch (err) {
      setAlert({
        type: "error",
        message: getApiErrorMessage(err, "Could not update wishlist."),
      });
    }
  };

  return (
    <div>
      <Link
        to="/products"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#e40046]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Products
      </Link>

      <AlertMessage
        type={alert?.type}
        message={alert?.message}
        onClose={() => setAlert(null)}
      />

      <div className="grid gap-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs md:grid-cols-2 lg:p-10">
        {/* Image */}
        <div className="overflow-hidden rounded-xl bg-slate-100">
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              className="h-full max-h-[440px] w-full object-cover"
            />
          ) : (
            <div className="flex h-80 items-center justify-center text-slate-400">
              No Product Image
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex flex-col">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#e40046]">
            <span>{product.category_name}</span>
            <span>&bull;</span>
            <span>{product.brand}</span>
          </div>

          <h1 className="mt-2 text-3xl font-bold text-slate-900">{product.name}</h1>

          <div className="mt-4 flex items-center gap-4">
            <span className="text-3xl font-extrabold text-slate-900">
              {formatPrice(product.price)}
            </span>
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                canBuy
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-rose-100 text-rose-800"
              }`}
            >
              {canBuy ? `In Stock (${product.stock} available)` : "Out of Stock"}
            </span>
          </div>

          <p className="mt-6 leading-relaxed text-slate-600">{product.description}</p>

          {/* Quantity & Actions */}
          <div className="mt-8 space-y-4">
            {canBuy && (
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium text-slate-700">Quantity:</span>
                <div className="inline-flex items-center rounded-lg border border-slate-300">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-2 text-slate-600 hover:bg-slate-100"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-10 text-center text-sm font-semibold">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                    className="p-2 text-slate-600 hover:bg-slate-100"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                disabled={!canBuy || submitting}
                onClick={handleAddToCart}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#e40046] px-6 py-3 text-sm font-semibold text-white hover:bg-[#c4003c] disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                <ShoppingCart className="h-4 w-4" />
                {submitting ? "Adding..." : canBuy ? "Add to Cart" : "Out of Stock"}
              </button>

              <button
                type="button"
                onClick={handleWishlist}
                className={`inline-flex items-center gap-2 rounded-lg border px-5 py-3 text-sm font-semibold transition ${
                  inWishlist
                    ? "border-rose-200 bg-rose-50 text-rose-600"
                    : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <Heart className={`h-4 w-4 ${inWishlist ? "fill-current" : ""}`} />
                {inWishlist ? "Wishlisted" : "Wishlist"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
