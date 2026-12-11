import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-neutral-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-6 text-sm text-neutral-500 sm:flex-row sm:px-6 lg:px-8">
        <p>
          &copy; {new Date().getFullYear()}{" "}
          <span className="font-semibold text-[#e40046]">Snapdeal</span>. Built with
          Django REST Framework &amp; React.
        </p>
        <div className="flex gap-6">
          <Link to="/products" className="hover:text-[#e40046]">
            Shop
          </Link>
          <Link to="/cart" className="hover:text-[#e40046]">
            Cart
          </Link>
          <Link to="/orders" className="hover:text-[#e40046]">
            Orders
          </Link>
        </div>
      </div>
    </footer>
  );
}
