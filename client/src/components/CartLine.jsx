import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";

const quantityButtonClasses =
  "h-9 w-9 cursor-pointer rounded-md border border-slate-300 bg-white disabled:cursor-not-allowed disabled:opacity-40";

function getStockWarning(product, quantity) {
  if (product.stock === 0) {
    return "Out of stock. Please remove it.";
  }

  if (quantity > product.stock) {
    return `Only ${product.stock} left. Please reduce the quantity.`;
  }

  return "";
}

export default function CartLine({ line }) {
  const { changeQuantity, removeFromCart } = useCart();
  const { productId, quantity, product } = line;

  const removeButton = (
    <button
      type="button"
      onClick={() => removeFromCart(productId)}
      className="cursor-pointer text-sm text-red-700 underline"
    >
      Remove
    </button>
  );

  if (!product) {
    return (
      <li className="flex items-center justify-between gap-4 p-4">
        <p className="text-red-700">This product is no longer available.</p>
        {removeButton}
      </li>
    );
  }

  const stockWarning = getStockWarning(product, quantity);

  return (
    <li className="flex flex-wrap items-center gap-4 p-4">
      <img src={product.imageUrl} alt="" className="h-20 w-20 rounded-md" />

      <div className="min-w-40 flex-1">
        <Link to={`/products/${product.id}`} className="font-medium">
          {product.name}
        </Link>
        <p className="text-sm text-slate-600">{product.price} coins each</p>
        {stockWarning && <p className="text-sm text-red-700">{stockWarning}</p>}
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label={`Decrease quantity of ${product.name}`}
          onClick={() => changeQuantity(productId, quantity - 1)}
          disabled={quantity <= 1}
          className={quantityButtonClasses}
        >
          −
        </button>
        <span className="w-8 text-center">{quantity}</span>
        <button
          type="button"
          aria-label={`Increase quantity of ${product.name}`}
          onClick={() => changeQuantity(productId, quantity + 1)}
          disabled={quantity >= product.stock}
          className={quantityButtonClasses}
        >
          +
        </button>
      </div>

      <p className="w-24 text-right font-medium">{product.price * quantity} coins</p>
      {removeButton}
    </li>
  );
}
