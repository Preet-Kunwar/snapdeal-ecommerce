import { createContext, useCallback, useEffect, useState } from "react";
import cartService from "../services/cartService";
import wishlistService from "../services/wishlistService";
import useAuth from "../hooks/useAuth";

export const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState({ items: [], total_items: 0, total_amount: "0.00" });
  const [wishlist, setWishlist] = useState({ products: [], count: 0 });
  const [loading, setLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCart({ items: [], total_items: 0, total_amount: "0.00" });
      return null;
    }
    try {
      setLoading(true);
      const data = await cartService.getCart();
      setCart(data);
      return data;
    } catch {
      return null;
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const fetchWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      setWishlist({ products: [], count: 0 });
      return null;
    }
    try {
      const data = await wishlistService.getWishlist();
      setWishlist(data);
      return data;
    } catch {
      return null;
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchCart();
      fetchWishlist();
    } else {
      setCart({ items: [], total_items: 0, total_amount: "0.00" });
      setWishlist({ products: [], count: 0 });
    }
  }, [isAuthenticated, fetchCart, fetchWishlist]);

  const addToCart = async (productId, quantity = 1) => {
    const updated = await cartService.addItem(productId, quantity);
    setCart(updated);
    return updated;
  };

  const updateQuantity = async (itemId, quantity) => {
    const updated = await cartService.updateItemQuantity(itemId, quantity);
    setCart(updated);
    return updated;
  };

  const removeItem = async (itemId) => {
    const updated = await cartService.removeItem(itemId);
    setCart(updated);
    return updated;
  };

  const clearCart = async () => {
    const updated = await cartService.clearCart();
    setCart(updated);
    return updated;
  };

  const resetLocalCart = () => {
    setCart({ items: [], total_items: 0, total_amount: "0.00" });
  };

  const toggleWishlist = async (productId) => {
    const isInWishlist = wishlist.products.some((p) => p.id === productId);
    const updated = isInWishlist
      ? await wishlistService.removeFromWishlist(productId)
      : await wishlistService.addToWishlist(productId);
    setWishlist(updated);
    return !isInWishlist;
  };

  const wishlistIds = new Set(wishlist.products.map((p) => p.id));

  return (
    <CartContext.Provider
      value={{
        cart,
        cartItems: cart.items || [],
        totalItems: cart.total_items || 0,
        totalAmount: cart.total_amount || "0.00",
        wishlist,
        wishlistProducts: wishlist.products || [],
        wishlistCount: wishlist.count || 0,
        wishlistIds,
        loading,
        fetchCart,
        fetchWishlist,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        resetLocalCart,
        toggleWishlist,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
