import { useState } from "react";
import { Heart, ShoppingCart, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import AlertMessage from "../components/AlertMessage";
import EmptyState from "../components/EmptyState";
import useCart from "../hooks/useCart";
import { formatPrice, getApiErrorMessage } from "../utils/formatters";

export default function WishlistPage() {
  const { wishlistProducts, addToCart, toggleWishlist } = useCart();
  const [alert, setAlert] = useState(null);

  const handleMoveToCart = async (product) => {
    try {
      await addToCart(product.id, 1);
      setAlert({ type: "success", message: `Added "${product.name}" to cart.` });
    } catch (err) {
      setAlert({
        type: "error",
        message: getApiErrorMessage(err, "Could not add to cart."),
      });
    }
  };

  const handleRemove = async (product) => {
    try {
      await toggleWishlist(product.id);
      setAlert({
        type: "success",
        message: `Removed "${product.name}" from wishlist.`,
      });
    } catch (err) {
      setAlert({
        type: "error",
        message: getApiErrorMessage(err, "Failed to update wishlist."),
      });
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">My Wishlist</h1>
        <p className="text-sm text-slate-500">
          {wishlistProducts.length} saved item(s)
        </p>
      </div>

      <AlertMessage
        type={alert?.type}
        message={alert?.message}
        onClose={() => setAlert(null)}
      />

      {wishlistProducts.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Your wishlist is empty"
          description="Save products you love by clicking the heart icon on any product."
          actionLabel="Explore Products"
          actionTo="/products"
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {wishlistProducts.map((product) => {
            const canBuy = product.is_available && product.stock > 0;
            return (
              <div
                key={product.id}
                className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs"
              >
                <Link
                  to={`/products/${product.id}`}
                  className="aspect-[4/3] bg-slate-100"
                >
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm text-slate-400">
                      No Image
                    </div>
                  )}
                </Link>
                <div className="flex flex-1 flex-col p-4">
                  <Link
                    to={`/products/${product.id}`}
                    className="font-semibold text-slate-900 hover:text-[#e40046]"
                  >
                    {product.name}
                  </Link>
                  <p className="mt-1 text-lg font-bold text-slate-900">
                    {formatPrice(product.price)}
                  </p>
                  <div className="mt-auto flex gap-2 pt-4">
                    <button
                      type="button"
                      disabled={!canBuy}
                      onClick={() => handleMoveToCart(product)}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#e40046] px-3 py-2 text-xs font-semibold text-white hover:bg-[#c4003c] disabled:bg-slate-300"
                    >
                      <ShoppingCart className="h-3.5 w-3.5" />
                      {canBuy ? "Add to Cart" : "Out of Stock"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemove(product)}
                      aria-label="Remove from wishlist"
                      className="rounded-lg border border-slate-200 p-2 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
