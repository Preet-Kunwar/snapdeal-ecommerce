import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { CartContext } from "../context/CartContext";
import CartPage from "../pages/CartPage";

function renderCartPage(cartValue) {
  return render(
    <MemoryRouter>
      <CartContext.Provider value={cartValue}>
        <CartPage />
      </CartContext.Provider>
    </MemoryRouter>
  );
}

describe("CartPage", () => {
  it("shows empty state when cart has no items", () => {
    renderCartPage({
      cartItems: [],
      totalAmount: "0.00",
      totalItems: 0,
      loading: false,
      updateQuantity: vi.fn(),
      removeItem: vi.fn(),
      clearCart: vi.fn(),
    });

    expect(screen.getByText(/your cart is empty/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /browse products/i })).toBeInTheDocument();
  });

  it("renders cart items and updates quantity", async () => {
    const user = userEvent.setup();
    const updateQuantity = vi.fn().mockResolvedValue({});
    renderCartPage({
      cartItems: [
        {
          id: 5,
          quantity: 2,
          subtotal: "100.00",
          product: { id: 1, name: "Mechanical Keyboard", price: "50.00", stock: 8, image: null },
        },
      ],
      totalAmount: "100.00",
      totalItems: 2,
      loading: false,
      updateQuantity,
      removeItem: vi.fn(),
      clearCart: vi.fn(),
    });

    expect(screen.getByText("Mechanical Keyboard")).toBeInTheDocument();
    expect(screen.getAllByText("$100.00").length).toBeGreaterThan(0);

    await user.click(screen.getByRole("button", { name: /increase quantity/i }));
    expect(updateQuantity).toHaveBeenCalledWith(5, 3);
    expect(screen.getByRole("link", { name: /proceed to checkout/i })).toBeInTheDocument();
  });
});
