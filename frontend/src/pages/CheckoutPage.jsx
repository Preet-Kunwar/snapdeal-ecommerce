import { useEffect, useState } from "react";
import { CheckCircle, ShoppingBag } from "lucide-react";
import { useNavigate } from "react-router-dom";
import AlertMessage from "../components/AlertMessage";
import EmptyState from "../components/EmptyState";
import useAuth from "../hooks/useAuth";
import useCart from "../hooks/useCart";
import orderService from "../services/orderService";
import { formatPrice, getApiErrorMessage } from "../utils/formatters";

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { cartItems, totalAmount, resetLocalCart } = useCart();

  const [shipping, setShipping] = useState({
    shipping_address: "",
    shipping_city: "",
    shipping_postal_code: "",
    shipping_country: "",
    phone: "",
    notes: "",
  });
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user?.profile) {
      setShipping((prev) => ({
        ...prev,
        shipping_address: prev.shipping_address || user.profile.address || "",
        shipping_city: prev.shipping_city || user.profile.city || "",
        shipping_postal_code:
          prev.shipping_postal_code || user.profile.postal_code || "",
        shipping_country: prev.shipping_country || user.profile.country || "",
        phone: prev.phone || user.profile.phone || "",
      }));
    }
  }, [user]);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError("");
    try {
      setPlacing(true);
      const order = await orderService.placeOrder(shipping);
      resetLocalCart();
      navigate(`/orders/confirmation/${order.id}`, {
        state: { order },
        replace: true,
      });
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to place order."));
    } finally {
      setPlacing(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title="Nothing to checkout"
        description="Add products to your cart before placing an order."
        actionLabel="Shop Products"
        actionTo="/products"
      />
    );
  }

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="mb-2 text-2xl font-bold text-slate-900">
        Order Summary &amp; Checkout
      </h1>
      <p className="mb-6 text-sm text-slate-500">
        Review your items and confirm shipping details. No online payment is required.
      </p>

      <AlertMessage type="error" message={error} onClose={() => setError("")} />

      <form onSubmit={handlePlaceOrder} className="grid gap-8 lg:grid-cols-3">
        {/* Shipping Details */}
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2">
          <h2 className="text-lg font-semibold text-slate-900">
            Delivery Information
          </h2>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Shipping Address *
            </label>
            <textarea
              required
              rows="2"
              value={shipping.shipping_address}
              onChange={(e) =>
                setShipping((s) => ({ ...s, shipping_address: e.target.value }))
              }
              placeholder="Street address, apartment, suite"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                City *
              </label>
              <input
                type="text"
                required
                value={shipping.shipping_city}
                onChange={(e) =>
                  setShipping((s) => ({ ...s, shipping_city: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Postal Code *
              </label>
              <input
                type="text"
                required
                value={shipping.shipping_postal_code}
                onChange={(e) =>
                  setShipping((s) => ({
                    ...s,
                    shipping_postal_code: e.target.value,
                  }))
                }
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Country *
              </label>
              <input
                type="text"
                required
                value={shipping.shipping_country}
                onChange={(e) =>
                  setShipping((s) => ({ ...s, shipping_country: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Phone Number
              </label>
              <input
                type="text"
                value={shipping.phone}
                onChange={(e) =>
                  setShipping((s) => ({ ...s, phone: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Order Notes (Optional)
              </label>
              <input
                type="text"
                value={shipping.notes}
                onChange={(e) =>
                  setShipping((s) => ({ ...s, notes: e.target.value }))
                }
                placeholder="Delivery instructions..."
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <div className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>

          <ul className="mt-4 divide-y divide-slate-100">
            {cartItems.map((item) => (
              <li key={item.id} className="flex justify-between py-2.5 text-sm">
                <div className="pr-2">
                  <p className="font-medium text-slate-800">{item.product.name}</p>
                  <p className="text-xs text-slate-500">
                    Qty: {item.quantity} &times; {formatPrice(item.product.price)}
                  </p>
                </div>
                <span className="font-semibold text-slate-900">
                  {formatPrice(item.subtotal)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 border-t border-slate-200 pt-4">
            <div className="flex justify-between text-lg font-bold text-slate-900">
              <span>Order Total</span>
              <span>{formatPrice(totalAmount)}</span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Direct order confirmation without payment gateway.
            </p>
          </div>

          <button
            type="submit"
            disabled={placing}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-50"
          >
            <CheckCircle className="h-4 w-4" />
            {placing ? "Placing Order..." : "Place Order"}
          </button>
        </div>
      </form>
    </div>
  );
}
