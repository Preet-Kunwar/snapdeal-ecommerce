import { useCallback, useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import AlertMessage from "../components/AlertMessage";
import ConfirmModal from "../components/ConfirmModal";
import LoadingSpinner from "../components/LoadingSpinner";
import orderService from "../services/orderService";
import {
  STATUS_BADGE_CLASSES,
  formatDate,
  formatPrice,
  getApiErrorMessage,
} from "../utils/formatters";

export default function OrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const loadOrder = useCallback(async () => {
    try {
      setLoading(true);
      const data = await orderService.getOrderById(id);
      setOrder(data);
    } catch (err) {
      setAlert({
        type: "error",
        message: getApiErrorMessage(err, "Order not found."),
      });
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  const handleCancelOrder = async () => {
    try {
      setCancelling(true);
      const updated = await orderService.cancelOrder(order.id);
      setOrder(updated);
      setShowCancelModal(false);
      setAlert({ type: "success", message: "Order cancelled successfully." });
    } catch (err) {
      setAlert({
        type: "error",
        message: getApiErrorMessage(err, "Failed to cancel order."),
      });
      setShowCancelModal(false);
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading order details..." />;

  if (!order) {
    return (
      <div className="rounded-xl bg-white p-8 text-center shadow-xs">
        <AlertMessage type="error" message={alert?.message || "Order not found."} />
        <Link to="/orders" className="text-[#e40046] hover:underline">
          Back to My Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        to="/orders"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#e40046]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to My Orders
      </Link>

      <AlertMessage
        type={alert?.type}
        message={alert?.message}
        onClose={() => setAlert(null)}
      />

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Order {order.order_number}
            </h1>
            <p className="text-sm text-slate-500">
              Placed on {formatDate(order.created_at)}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span
              className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                STATUS_BADGE_CLASSES[order.status] || ""
              }`}
            >
              {order.status}
            </span>
            {order.can_cancel && (
              <button
                type="button"
                onClick={() => setShowCancelModal(true)}
                className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-1.5 text-sm font-medium text-rose-600 hover:bg-rose-100"
              >
                Cancel Order
              </button>
            )}
          </div>
        </div>

        {/* Shipping Info */}
        <div className="mt-4 grid gap-4 border-b border-slate-200 pb-4 text-sm sm:grid-cols-2">
          <div>
            <h3 className="font-semibold text-slate-900">Shipping Address</h3>
            <p className="mt-1 text-slate-600">
              {order.shipping_address || "Not specified"}
              <br />
              {[order.shipping_city, order.shipping_postal_code, order.shipping_country]
                .filter(Boolean)
                .join(", ")}
            </p>
            {order.phone && (
              <p className="mt-1 text-slate-500">Phone: {order.phone}</p>
            )}
          </div>
          {order.notes && (
            <div>
              <h3 className="font-semibold text-slate-900">Order Notes</h3>
              <p className="mt-1 text-slate-600">{order.notes}</p>
            </div>
          )}
        </div>

        {/* Items Snapshot */}
        <div className="mt-4">
          <h3 className="mb-3 font-semibold text-slate-900">Ordered Items</h3>
          <div className="divide-y divide-slate-100">
            {order.items?.map((item) => (
              <div key={item.id} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <p className="font-medium text-slate-900">{item.product_name}</p>
                  <p className="text-xs text-slate-500">
                    Unit price: {formatPrice(item.product_price)} &times; {item.quantity}
                  </p>
                </div>
                <span className="font-semibold text-slate-900">
                  {formatPrice(item.subtotal)}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex justify-between border-t border-slate-200 pt-4 text-lg font-bold text-slate-900">
            <span>Total</span>
            <span>{formatPrice(order.total_amount)}</span>
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={showCancelModal}
        title="Cancel Order"
        message={`Are you sure you want to cancel ${order.order_number}?`}
        confirmLabel="Cancel Order"
        loading={cancelling}
        onConfirm={handleCancelOrder}
        onCancel={() => setShowCancelModal(false)}
      />
    </div>
  );
}
