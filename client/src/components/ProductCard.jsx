import { Link } from "react-router-dom";

export default function ProductCard({ product }) {
  return (
    <Link
      to={`/products/${product.id}`}
      className="block overflow-hidden rounded-lg border border-slate-200 bg-white hover:border-indigo-400"
    >
      <img src={product.imageUrl} alt="" className="aspect-square w-full" />
      <div className="p-4">
        <h2 className="font-medium">{product.name}</h2>
        <p className="mt-1 text-slate-700">{product.price} coins</p>
        {product.stock === 0 && <p className="mt-1 text-sm text-red-700">Out of stock</p>}
      </div>
    </Link>
  );
}
