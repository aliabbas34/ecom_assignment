import { createContext, useContext, useEffect, useState } from "react";

const CART_STORAGE_KEY = "coin-store-cart";
const CartContext = createContext(null);

function loadSavedCart() {
  try {
    const savedCart = JSON.parse(localStorage.getItem(CART_STORAGE_KEY));
    return Array.isArray(savedCart) ? savedCart : [];
  } catch {
    // Someone may have edited localStorage by hand. An empty cart is better than a crash.
    return [];
  }
}

export function CartProvider({ children }) {
  // Each cart item is only { productId, quantity }. Names, prices and stock are
  // loaded from the backend when needed, because a saved copy could be out of date.
  const [cartItems, setCartItems] = useState(loadSavedCart);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
  }, [cartItems]);

  function getQuantity(productId) {
    const cartItem = cartItems.find((item) => item.productId === productId);
    return cartItem ? cartItem.quantity : 0;
  }

  function addToCart(productId) {
    const currentQuantity = getQuantity(productId);

    if (currentQuantity > 0) {
      changeQuantity(productId, currentQuantity + 1);
      return;
    }

    setCartItems([...cartItems, { productId, quantity: 1 }]);
  }

  function changeQuantity(productId, newQuantity) {
    const updatedItems = cartItems.map((item) => {
      if (item.productId !== productId) {
        return item;
      }

      return { productId, quantity: newQuantity };
    });

    setCartItems(updatedItems);
  }

  function removeFromCart(productId) {
    setCartItems(cartItems.filter((item) => item.productId !== productId));
  }

  function clearCart() {
    setCartItems([]);
  }

  const itemCount = cartItems.reduce((count, item) => count + item.quantity, 0);

  const value = {
    cartItems,
    itemCount,
    getQuantity,
    addToCart,
    changeQuantity,
    removeFromCart,
    clearCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  return useContext(CartContext);
}
