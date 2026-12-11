import { useEffect, useState } from "react";
import { DollarSign, Package, ShoppingCart, Users } from "lucide-react";
import { Link } from "react-router-dom";
import AlertMessage from "../../components/AlertMessage";
import LoadingSpinner from "../../components/LoadingSpinner";
import adminService from "../../services/adminService";
import {
  STATUS_BADGE_CLASSES,
  formatDate,
  formatPrice,
  getApiErrorMessage,
} from "../../utils/formatters";

export default function AdminDashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        const data = await adminService.getDashboard();
        setDashboard(data);
      } catch (err) {
        setError(getApiErrorMessage(err, "Failed to load admin dashboard."));
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  if (loading) return <LoadingSpinner label="Loading dashboard metrics..." />;

  const cards = [
    {
      label: "Total Users",
      value: dashboard?.total_users ?? 0,
      icon: Users,
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: "Total Products",
      value: dashboard?.total_products ?? 0,
      icon: Package,
      color: "bg-[#fff0f4] text-[#e40046]",
    },
    {
      label: "Total Orders",
      value: dashboard?.total_orders ?? 0,
      icon: ShoppingCart,
      color: "bg-amber-50 text-amber-600",
    },
    {
      label: "Total Revenue",
      value: formatPrice(dashboard?.total_revenue ?? 0),
      icon: DollarSign,
      color: "bg-emerald-50 text-emerald-600",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
        <p className="text-sm text-slate-500">
          Store performance overview and recent customer orders.
        </p>
      </div>

      <AlertMessage type="error" message={error} onClose={() => setError("")} />

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div>
                <p className="text-sm font-medium text-slate-500">{card.label}</p>
                <p className="mt-1 text-2xl font-bold text-slate-900">
                  {card.value}
                </p>
              </div>
              <div className={`rounded-xl p-3 ${card.color}`}>
                <Icon className="h-6 w-6" />
              </div>
            </div>
          );
        })}
      </div>

      <section className="rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-slate-900">Recent Orders</h2>
          <Link
            to="/admin/orders"
            className="text-sm font-medium text-[#e40046] hover:underline"
          >
            Manage all orders
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-6 py-3">Order #</th>
                <th className="px-6 py-3">Customer</th>
                <th className="px-6 py-3">Date</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {(dashboard?.recent_orders || []).length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-6 text-center text-slate-500">
                    No orders placed yet.
                  </td>
                </tr>
              ) : (
                dashboard.recent_orders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50">
                    <td className="px-6 py-3.5 font-semibold text-slate-900">
                      {order.order_number}
                    </td>
                    <td className="px-6 py-3.5 text-slate-600">
                      {order.customer_username}
                    </td>
                    <td className="px-6 py-3.5 text-slate-600">
                      {formatDate(order.created_at)}
                    </td>
                    <td className="px-6 py-3.5">
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                          STATUS_BADGE_CLASSES[order.status] || ""
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-right font-semibold text-slate-900">
                      {formatPrice(order.total_amount)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
