import { useState } from "react";
import { Heart, ShoppingCart } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import useCart from "../hooks/useCart";
import { formatPrice, getApiErrorMessage } from "../utils/formatters";

export default function ProductCard({ product, onNotify }) {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addToCart, toggleWishlist, wishlistIds } = useCart();
  const [adding, setAdding] = useState(false);

  const inWishlist = wishlistIds.has(product.id);
  const canBuy = product.is_available && product.stock > 0;

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    try {
      setAdding(true);
      await addToCart(product.id, 1);
      onNotify?.({ type: "success", message: `Added "${product.name}" to cart.` });
    } catch (error) {
      onNotify?.({
        type: "error",
        message: getApiErrorMessage(error, "Could not add product to cart."),
      });
    } finally {
      setAdding(false);
    }
  };

  const handleWishlist = async () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    try {
      const added = await toggleWishlist(product.id);
      onNotify?.({
        type: "success",
        message: added
          ? `Added "${product.name}" to wishlist.`
          : `Removed "${product.name}" from wishlist.`,
      });
    } catch (error) {
      onNotify?.({
        type: "error",
        message: getApiErrorMessage(error, "Failed to update wishlist."),
      });
    }
  };

  return (
    <div className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
        <Link to={`/products/${product.id}`}>
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-sm font-medium text-slate-400">
              No Image
            </div>
          )}
        </Link>
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
          className={`absolute right-3 top-3 rounded-full p-2 shadow-sm transition ${
            inWishlist
              ? "bg-rose-50 text-rose-600"
              : "bg-white/90 text-slate-500 hover:text-rose-600"
          }`}
        >
          <Heart className={`h-4 w-4 ${inWishlist ? "fill-current" : ""}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>{product.category_name}</span>
          <span>{product.brand}</span>
        </div>

        <Link
          to={`/products/${product.id}`}
          className="mt-1 line-clamp-2 text-base font-semibold text-slate-900 hover:text-[#e40046]"
        >
          {product.name}
        </Link>

        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between">
            <span className="text-lg font-bold text-slate-900">
              {formatPrice(product.price)}
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                canBuy
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-rose-50 text-rose-700"
              }`}
            >
              {canBuy ? `${product.stock} in stock` : "Out of Stock"}
            </span>
          </div>

          <button
            type="button"
            disabled={!canBuy || adding}
            onClick={handleAddToCart}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-[#e40046] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#c4003c] disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            <ShoppingCart className="h-4 w-4" />
            {adding ? "Adding..." : canBuy ? "Add to Cart" : "Unavailable"}
          </button>
        </div>
      </div>
    </div>
  );
}
