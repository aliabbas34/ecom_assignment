import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiGet } from "../api.js";
import Button from "../components/Button.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import LoadingMessage from "../components/LoadingMessage.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";

export default function ProductDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { addToCart, getQuantity } = useCart();
  const [product, setProduct] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function loadProduct() {
      try {
        const data = await apiGet(`/products/${id}`);
        setProduct(data.product);
      } catch (error) {
        setErrorMessage(error.message);
      }
    }

    loadProduct();
  }, [id]);

  if (errorMessage) {
    return <ErrorMessage>{errorMessage}</ErrorMessage>;
  }

  if (!product) {
    return <LoadingMessage />;
  }

  const quantityInCart = getQuantity(product.id);
  const isAdmin = user?.role === "ADMIN";
  const isOutOfStock = product.stock === 0;

  return (
    <>
      <Link to="/" className="text-indigo-700 underline">
        Back to products
      </Link>

      <div className="mt-6 grid gap-8 md:grid-cols-2">
        <img
          src={product.imageUrl}
          alt={product.name}
          className="w-full rounded-lg border border-slate-200"
        />

        <div className="space-y-4">
          <h1 className="text-2xl font-bold">{product.name}</h1>
          <p className="text-xl">{product.price} coins</p>
          <p className="text-slate-700">{product.description}</p>
          <p className={isOutOfStock ? "text-red-700" : "text-slate-600"}>
            {isOutOfStock ? "Out of stock" : `${product.stock} in stock`}
          </p>

          {isAdmin && <p className="text-slate-600">Admin accounts cannot place orders.</p>}

          {!isAdmin && (
            <Button
              onClick={() => addToCart(product.id)}
              disabled={quantityInCart >= product.stock}
            >
              Add to cart
            </Button>
          )}

          {!isAdmin && quantityInCart > 0 && (
            <p role="status">
              {quantityInCart} in your cart.{" "}
              <Link to="/cart" className="text-indigo-700 underline">
                View cart
              </Link>
            </p>
          )}
        </div>
      </div>
    </>
  );
}
