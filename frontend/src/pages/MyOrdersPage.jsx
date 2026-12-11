import { useCallback, useEffect, useState } from "react";
import { Package } from "lucide-react";
import { Link } from "react-router-dom";
import AlertMessage from "../components/AlertMessage";
import ConfirmModal from "../components/ConfirmModal";
import EmptyState from "../components/EmptyState";
import LoadingSpinner from "../components/LoadingSpinner";
import Pagination from "../components/Pagination";
import orderService from "../services/orderService";
import {
  STATUS_BADGE_CLASSES,
  formatDate,
  formatPrice,
  getApiErrorMessage,
} from "../utils/formatters";

export default function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);
      const data = await orderService.getMyOrders({ page, page_size: 8 });
      setOrders(data.results || []);
      setTotalCount(data.count || 0);
    } catch (err) {
      setAlert({
        type: "error",
        message: getApiErrorMessage(err, "Failed to load orders."),
      });
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    try {
      setCancelling(true);
      await orderService.cancelOrder(cancelTarget.id);
      setAlert({
        type: "success",
        message: `Order ${cancelTarget.order_number} has been cancelled.`,
      });
      setCancelTarget(null);
      loadOrders();
    } catch (err) {
      setAlert({
        type: "error",
        message: getApiErrorMessage(err, "Could not cancel order."),
      });
      setCancelTarget(null);
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">My Orders</h1>
        <p className="text-sm text-slate-500">Track and manage your order history.</p>
      </div>

      <AlertMessage
        type={alert?.type}
        message={alert?.message}
        onClose={() => setAlert(null)}
      />

      {loading ? (
        <LoadingSpinner label="Loading your orders..." />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No orders yet"
          description="You haven't placed any orders yet. Start exploring our store!"
          actionLabel="Browse Products"
          actionTo="/products"
        />
      ) : (
        <>
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3">Order #</th>
                  <th className="px-6 py-3">Date</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Items</th>
                  <th className="px-6 py-3">Total</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 font-semibold text-slate-900">
                      {order.order_number}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {formatDate(order.created_at)}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                          STATUS_BADGE_CLASSES[order.status] || ""
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {order.items?.length || 0} item(s)
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-900">
                      {formatPrice(order.total_amount)}
                    </td>
                    <td className="px-6 py-4 text-right space-x-3">
                      <Link
                        to={`/orders/${order.id}`}
                        className="font-medium text-[#e40046] hover:underline"
                      >
                        Details
                      </Link>
                      {order.can_cancel && (
                        <button
                          type="button"
                          onClick={() => setCancelTarget(order)}
                          className="font-medium text-rose-600 hover:underline"
                        >
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination
            currentPage={page}
            totalCount={totalCount}
            pageSize={8}
            onPageChange={setPage}
          />
        </>
      )}

      <ConfirmModal
        isOpen={Boolean(cancelTarget)}
        title="Cancel Order"
        message={`Are you sure you want to cancel order ${cancelTarget?.order_number}? Stock will be restored automatically.`}
        confirmLabel="Yes, Cancel Order"
        loading={cancelling}
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
}
