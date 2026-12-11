import { useState } from "react";
import {
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  ShoppingBag,
  ShoppingCart,
  User,
  X,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import useCart from "../hooks/useCart";

export default function Navbar() {
  const navigate = useNavigate();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { totalItems, wishlistCount } = useCart();

  const [searchQuery, setSearchQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    navigate(trimmed ? `/products?search=${encodeURIComponent(trimmed)}` : "/products");
    setMobileOpen(false);
  };

  const handleLogout = async () => {
    setMenuOpen(false);
    setMobileOpen(false);
    await logout();
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-40 bg-[#e40046] text-white shadow-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2 text-2xl font-bold tracking-tight text-white">
          <ShoppingBag className="h-6 w-6" />
          <span>Snapdeal</span>
        </Link>

        {/* Search Bar (Desktop) */}
        <form onSubmit={handleSearch} className="hidden flex-1 max-w-xl md:flex">
          <div className="flex w-full overflow-hidden rounded-md bg-white shadow-xs">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products & brands"
              className="w-full px-4 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Search products"
              className="inline-flex items-center gap-1.5 bg-neutral-900 px-5 py-2 text-sm font-medium text-white transition hover:bg-neutral-800"
            >
              <Search className="h-4 w-4" />
              <span>Search</span>
            </button>
          </div>
        </form>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-5 md:flex">
          <Link
            to="/products"
            className="text-sm font-medium text-white/95 hover:text-white"
          >
            Products
          </Link>

          {isAuthenticated && (
            <>
              <Link
                to="/wishlist"
                className="relative flex items-center gap-1.5 text-sm font-medium text-white/95 hover:text-white"
              >
                <Heart className="h-5 w-5" />
                {wishlistCount > 0 && (
                  <span className="rounded-full bg-white px-1.5 py-0.5 text-xs font-bold text-[#e40046]">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              <Link
                to="/cart"
                className="relative flex items-center gap-1.5 text-sm font-medium text-white/95 hover:text-white"
              >
                <ShoppingCart className="h-5 w-5" />
                <span>Cart</span>
                <span className="rounded-full bg-neutral-900 px-2 py-0.5 text-xs font-bold text-white">
                  {totalItems}
                </span>
              </Link>
            </>
          )}

          {isAuthenticated ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded-md bg-white/15 px-3 py-1.5 text-sm font-medium text-white hover:bg-white/25"
              >
                <User className="h-4 w-4" />
                <span>{user?.username}</span>
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-lg border border-neutral-200 bg-white py-2 text-neutral-800 shadow-lg">
                  <Link
                    to="/profile"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-50"
                  >
                    <User className="h-4 w-4" />
                    My Profile
                  </Link>
                  <Link
                    to="/orders"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-50"
                  >
                    <Package className="h-4 w-4" />
                    My Orders
                  </Link>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-[#e40046] hover:bg-[#fff0f4]"
                    >
                      <LayoutDashboard className="h-4 w-4" />
                      Admin Dashboard
                    </Link>
                  )}
                  <hr className="my-1 border-neutral-100" />
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-rose-600 hover:bg-rose-50"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                to="/login"
                className="text-sm font-medium text-white/95 hover:text-white"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-semibold text-white hover:bg-neutral-800"
              >
                Register
              </Link>
            </div>
          )}
        </nav>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          className="rounded-md p-2 text-white hover:bg-white/15 md:hidden"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/15 bg-[#c4003c] px-4 py-4 md:hidden">
          <form onSubmit={handleSearch} className="mb-4 flex gap-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products..."
              className="w-full rounded-md bg-white px-3 py-2 text-sm text-neutral-900"
            />
            <button
              type="submit"
              className="rounded-md bg-neutral-900 px-3 py-2 text-sm font-medium text-white"
            >
              Go
            </button>
          </form>

          <div className="flex flex-col gap-3 text-sm font-medium text-white">
            <Link to="/products" onClick={() => setMobileOpen(false)}>
              Products
            </Link>
            {isAuthenticated ? (
              <>
                <Link to="/cart" onClick={() => setMobileOpen(false)}>
                  Cart ({totalItems})
                </Link>
                <Link to="/wishlist" onClick={() => setMobileOpen(false)}>
                  Wishlist ({wishlistCount})
                </Link>
                <Link to="/orders" onClick={() => setMobileOpen(false)}>
                  My Orders
                </Link>
                <Link to="/profile" onClick={() => setMobileOpen(false)}>
                  Profile
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="font-semibold underline"
                  >
                    Admin Dashboard
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-left text-white/90 underline"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileOpen(false)}>
                  Sign In
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)}>
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
