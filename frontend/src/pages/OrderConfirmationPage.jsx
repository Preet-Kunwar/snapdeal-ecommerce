import { useEffect, useState } from "react";
import { CheckCircle2, Package } from "lucide-react";
import { Link, useLocation, useParams } from "react-router-dom";
import LoadingSpinner from "../components/LoadingSpinner";
import orderService from "../services/orderService";
import { formatDate, formatPrice } from "../utils/formatters";

export default function OrderConfirmationPage() {
  const { id } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(location.state?.order || null);
  const [loading, setLoading] = useState(!location.state?.order);

  useEffect(() => {
    if (!order && id) {
      orderService
        .getOrderById(id)
        .then(setOrder)
        .finally(() => setLoading(false));
    }
  }, [id, order]);

  if (loading) return <LoadingSpinner label="Loading confirmation..." />;

  if (!order) {
    return (
      <div className="rounded-xl bg-white p-8 text-center shadow-xs">
        <p className="text-slate-600">Order details not found.</p>
        <Link to="/orders" className="mt-4 inline-block text-[#e40046] hover:underline">
          Go to My Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-emerald-200 bg-white p-8 text-center shadow-sm">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
        <CheckCircle2 className="h-10 w-10" />
      </div>

      <h1 className="mt-4 text-3xl font-bold text-slate-900">
        Order Placed Successfully!
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        Thank you for shopping with Snapdeal. Your order has been recorded and stock
        has been reserved.
      </p>

      <div className="mt-6 rounded-xl bg-slate-50 p-5 text-left text-sm">
        <div className="flex flex-wrap justify-between gap-2 border-b border-slate-200 pb-3">
          <div>
            <span className="text-slate-500">Order Number:</span>{" "}
            <span className="font-bold text-slate-900">{order.order_number}</span>
          </div>
          <div>
            <span className="text-slate-500">Date:</span>{" "}
            <span className="font-medium text-slate-900">
              {formatDate(order.created_at)}
            </span>
          </div>
        </div>

        <ul className="mt-3 divide-y divide-slate-200">
          {order.items?.map((item) => (
            <li key={item.id} className="flex justify-between py-2">
              <span>
                {item.product_name} &times; {item.quantity}
              </span>
              <span className="font-semibold">{formatPrice(item.subtotal)}</span>
            </li>
          ))}
        </ul>

        <div className="mt-3 flex justify-between border-t border-slate-200 pt-3 text-base font-bold text-slate-900">
          <span>Total Amount</span>
          <span>{formatPrice(order.total_amount)}</span>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Link
          to={`/orders/${order.id}`}
          className="inline-flex items-center gap-2 rounded-lg bg-[#e40046] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#c4003c]"
        >
          <Package className="h-4 w-4" />
          View Order Details
        </Link>
        <Link
          to="/products"
          className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}
