import { useEffect, useState } from "react";
import { apiGet } from "../api.js";
import { useCart } from "../context/CartContext.jsx";

// The cart only stores product IDs and quantities. This hook adds the current
// product details, and is shared by the cart page and the checkout page.
export function useCartDetails() {
  const { cartItems } = useCart();
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function loadProducts() {
      try {
        const data = await apiGet("/products");
        setProducts(data.products);
      } catch (error) {
        setErrorMessage(error.message);
      } finally {
        setIsLoading(false);
      }
    }

    loadProducts();
  }, []);

  // "product" is undefined when the product no longer exists in the store.
  const cartLines = cartItems.map((item) => ({
    productId: item.productId,
    quantity: item.quantity,
    product: products.find((product) => product.id === item.productId),
  }));

  const totalCoins = cartLines.reduce((total, line) => {
    const price = line.product ? line.product.price : 0;
    return total + price * line.quantity;
  }, 0);

  const hasProblem = cartLines.some(
    (line) => !line.product || line.quantity > line.product.stock,
  );

  return { cartLines, totalCoins, hasProblem, isLoading, errorMessage };
}
