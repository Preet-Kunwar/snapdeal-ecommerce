import { useState } from "react";
import { Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import AlertMessage from "../components/AlertMessage";
import ConfirmModal from "../components/ConfirmModal";
import EmptyState from "../components/EmptyState";
import LoadingSpinner from "../components/LoadingSpinner";
import useCart from "../hooks/useCart";
import { formatPrice, getApiErrorMessage } from "../utils/formatters";

export default function CartPage() {
  const {
    cartItems,
    totalAmount,
    totalItems,
    loading,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  const [alert, setAlert] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const handleQuantityChange = async (item, newQty) => {
    if (newQty < 1) return;
    setAlert(null);
    try {
      setBusyId(item.id);
      await updateQuantity(item.id, newQty);
    } catch (err) {
      setAlert({
        type: "error",
        message: getApiErrorMessage(err, "Failed to update quantity."),
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleRemove = async (itemId) => {
    setAlert(null);
    try {
      setBusyId(itemId);
      await removeItem(itemId);
    } catch (err) {
      setAlert({
        type: "error",
        message: getApiErrorMessage(err, "Failed to remove item."),
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleClearCart = async () => {
    try {
      await clearCart();
      setConfirmClear(false);
      setAlert({ type: "success", message: "Cart cleared." });
    } catch (err) {
      setAlert({
        type: "error",
        message: getApiErrorMessage(err, "Failed to clear cart."),
      });
    }
  };

  if (loading) return <LoadingSpinner label="Loading your cart..." />;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Shopping Cart</h1>
          <p className="text-sm text-slate-500">{totalItems} item(s) in your cart</p>
        </div>

        {cartItems.length > 0 && (
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-sm font-medium text-rose-600 hover:bg-rose-100"
          >
            <Trash2 className="h-4 w-4" />
            Clear Cart
          </button>
        )}
      </div>

      <AlertMessage
        type={alert?.type}
        message={alert?.message}
        onClose={() => setAlert(null)}
      />

      {cartItems.length === 0 ? (
        <EmptyState
          icon={ShoppingCart}
          title="Your cart is empty"
          description="Looks like you haven't added any products yet."
          actionLabel="Browse Products"
          actionTo="/products"
        />
      ) : (
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Items List */}
          <div className="space-y-4 lg:col-span-2">
            {cartItems.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-4">
                  <Link
                    to={`/products/${item.product.id}`}
                    className="h-20 w-24 shrink-0 overflow-hidden rounded-lg bg-slate-100"
                  >
                    {item.product.image ? (
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs text-slate-400">
                        No Image
                      </div>
                    )}
                  </Link>
                  <div>
                    <Link
                      to={`/products/${item.product.id}`}
                      className="font-semibold text-slate-900 hover:text-[#e40046]"
                    >
                      {item.product.name}
                    </Link>
                    <p className="text-xs text-slate-500">
                      {formatPrice(item.product.price)} each &bull; Stock:{" "}
                      {item.product.stock}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="inline-flex items-center rounded-lg border border-slate-300">
                    <button
                      type="button"
                      disabled={busyId === item.id || item.quantity <= 1}
                      onClick={() => handleQuantityChange(item, item.quantity - 1)}
                      aria-label="Decrease quantity"
                      className="p-2 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-9 text-center text-sm font-semibold">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      disabled={
                        busyId === item.id || item.quantity >= item.product.stock
                      }
                      onClick={() => handleQuantityChange(item, item.quantity + 1)}
                      aria-label="Increase quantity"
                      className="p-2 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <span className="w-24 text-right font-bold text-slate-900">
                    {formatPrice(item.subtotal)}
                  </span>

                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => handleRemove(item.id)}
                    aria-label="Remove item"
                    className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="text-lg font-bold text-slate-900">Cart Summary</h2>
            <div className="mt-4 space-y-2 border-b border-slate-200 pb-4 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Items ({totalItems})</span>
                <span>{formatPrice(totalAmount)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Shipping</span>
                <span className="font-medium text-emerald-600">Free</span>
              </div>
            </div>
            <div className="mt-4 flex justify-between text-lg font-bold text-slate-900">
              <span>Total</span>
              <span>{formatPrice(totalAmount)}</span>
            </div>

            <Link
              to="/checkout"
              className="mt-6 block w-full rounded-lg bg-[#e40046] py-3 text-center text-sm font-semibold text-white hover:bg-[#c4003c]"
            >
              Proceed to Checkout
            </Link>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={confirmClear}
        title="Clear Shopping Cart"
        message="Are you sure you want to remove all items from your shopping cart?"
        confirmLabel="Clear Cart"
        onConfirm={handleClearCart}
        onCancel={() => setConfirmClear(false)}
      />
    </div>
  );
}
