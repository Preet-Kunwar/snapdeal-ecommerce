import { useCallback, useEffect, useState } from "react";
import { Eye, Search } from "lucide-react";
import AlertMessage from "../../components/AlertMessage";
import ConfirmModal from "../../components/ConfirmModal";
import LoadingSpinner from "../../components/LoadingSpinner";
import Pagination from "../../components/Pagination";
import adminService from "../../services/adminService";
import {
  STATUS_BADGE_CLASSES,
  formatDate,
  formatPrice,
  getApiErrorMessage,
} from "../../utils/formatters";

const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);

  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);
      const data = await adminService.getOrders({
        page,
        page_size: 8,
        search,
        status: statusFilter,
      });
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
  }, [page, search, statusFilter]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleStatusChange = async (orderId, newStatus) => {
    setAlert(null);
    try {
      await adminService.updateOrderStatus(orderId, newStatus);
      setAlert({ type: "success", message: `Order status updated to ${newStatus}.` });
      loadOrders();
    } catch (err) {
      setAlert({
        type: "error",
        message: getApiErrorMessage(err, "Could not update order status."),
      });
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    try {
      await adminService.cancelOrder(cancelTarget.id);
      setAlert({
        type: "success",
        message: `Order ${cancelTarget.order_number} cancelled.`,
      });
      setCancelTarget(null);
      loadOrders();
    } catch (err) {
      setAlert({
        type: "error",
        message: getApiErrorMessage(err, "Could not cancel order."),
      });
      setCancelTarget(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Manage Orders</h1>
        <p className="text-sm text-slate-500">{totalCount} total order(s)</p>
      </div>

      <AlertMessage
        type={alert?.type}
        message={alert?.message}
        onClose={() => setAlert(null)}
      />

      <div className="flex flex-wrap gap-3">
        <div className="relative max-w-xs flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search order # or customer..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-4 text-sm"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm"
        >
          <option value="">All Statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading orders..." />
      ) : (
        <>
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Order #</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Total</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3.5 font-semibold text-slate-900">
                      {order.order_number}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">
                      {order.customer_username}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">
                      {formatDate(order.created_at)}
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-slate-900">
                      {formatPrice(order.total_amount)}
                    </td>
                    <td className="px-5 py-3.5">
                      <select
                        value={order.status}
                        disabled={order.status === "CANCELLED"}
                        onChange={(e) =>
                          handleStatusChange(order.id, e.target.value)
                        }
                        aria-label={`Status for ${order.order_number}`}
                        className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${
                          STATUS_BADGE_CLASSES[order.status] || ""
                        }`}
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-5 py-3.5 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(order)}
                        className="inline-flex items-center gap-1 rounded px-2.5 py-1 text-[#e40046] hover:bg-[#fff0f4]"
                      >
                        <Eye className="h-4 w-4" />
                        Details
                      </button>
                      {order.status !== "CANCELLED" &&
                        order.status !== "DELIVERED" && (
                          <button
                            type="button"
                            onClick={() => setCancelTarget(order)}
                            className="rounded px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50"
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

      {/* Order Details Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900">
              Order {selectedOrder.order_number}
            </h3>
            <p className="text-xs text-slate-500">
              Customer: {selectedOrder.customer_username} (
              {selectedOrder.customer_email})
            </p>

            <div className="mt-4 divide-y divide-slate-100 text-sm">
              {selectedOrder.items?.map((item) => (
                <div key={item.id} className="flex justify-between py-2">
                  <span>
                    {item.product_name} &times; {item.quantity}
                  </span>
                  <span className="font-semibold">
                    {formatPrice(item.subtotal)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-3 flex justify-between border-t border-slate-200 pt-3 font-bold">
              <span>Total</span>
              <span>{formatPrice(selectedOrder.total_amount)}</span>
            </div>

            <div className="mt-6 text-right">
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(cancelTarget)}
        title="Cancel Order"
        message={`Cancel order ${cancelTarget?.order_number}? Stock for all ordered items will be restored.`}
        confirmLabel="Cancel Order"
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
}
