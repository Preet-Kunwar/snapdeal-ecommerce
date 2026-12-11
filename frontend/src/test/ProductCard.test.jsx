import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import ProductCard from "../components/ProductCard";
import { AuthContext } from "../context/AuthContext";
import { CartContext } from "../context/CartContext";

const sampleProduct = {
  id: 1,
  name: "Wireless Headphones",
  category_name: "Electronics",
  brand: "SoundCore",
  price: "149.99",
  stock: 10,
  is_available: true,
  image: null,
};

function renderCard(product, { isAuthenticated = true, addToCart = vi.fn() } = {}) {
  return render(
    <MemoryRouter>
      <AuthContext.Provider
        value={{ user: isAuthenticated ? { username: "alex" } : null, isAuthenticated, isAdmin: false, loading: false }}
      >
        <CartContext.Provider
          value={{
            addToCart,
            toggleWishlist: vi.fn(),
            wishlistIds: new Set(),
          }}
        >
          <ProductCard product={product} onNotify={vi.fn()} />
        </CartContext.Provider>
      </AuthContext.Provider>
    </MemoryRouter>
  );
}

describe("ProductCard", () => {
  it("renders product info and triggers addToCart when clicked", async () => {
    const user = userEvent.setup();
    const addToCart = vi.fn().mockResolvedValue({});
    renderCard(sampleProduct, { addToCart });

    expect(screen.getByText("Wireless Headphones")).toBeInTheDocument();
    expect(screen.getByText("$149.99")).toBeInTheDocument();
    expect(screen.getByText("10 in stock")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /add to cart/i }));
    expect(addToCart).toHaveBeenCalledWith(1, 1);
  });

  it("disables purchase button when product is out of stock", () => {
    renderCard({ ...sampleProduct, stock: 0 });
    const button = screen.getByRole("button", { name: /unavailable/i });
    expect(button).toBeDisabled();
  });
});
