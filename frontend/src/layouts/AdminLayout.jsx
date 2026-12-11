import {
  FolderTree,
  LayoutDashboard,
  Package,
  ShoppingCart,
  Store,
  Users,
} from "lucide-react";
import { Link, NavLink, Outlet } from "react-router-dom";

const adminLinks = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/admin/products", label: "Products", icon: Package },
  { to: "/admin/categories", label: "Categories", icon: FolderTree },
  { to: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { to: "/admin/users", label: "Users", icon: Users },
];

export default function AdminLayout() {
  return (
    <div className="flex min-h-screen bg-[#f7f7f7]">
      <aside className="w-64 shrink-0 border-r border-neutral-200 bg-white">
        <div className="border-b border-neutral-200 px-6 py-5">
          <Link to="/admin" className="text-lg font-bold text-[#e40046]">
            Snapdeal Admin
          </Link>
          <p className="mt-0.5 text-xs text-neutral-500">Store Management</p>
        </div>

        <nav className="space-y-1 p-4">
          {adminLinks.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? "bg-[#fff0f4] text-[#e40046]"
                      : "text-neutral-700 hover:bg-neutral-50"
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-neutral-200 p-4">
          <Link
            to="/"
            className="flex items-center gap-2 rounded-lg border border-neutral-200 px-3 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
          >
            <Store className="h-4 w-4" />
            Back to Storefront
          </Link>
        </div>
      </aside>

      <div className="flex-1 overflow-x-auto p-6 lg:p-8">
        <Outlet />
      </div>
    </div>
  );
}
