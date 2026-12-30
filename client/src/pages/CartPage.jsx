import { useNavigate } from "react-router-dom";
import Button from "../components/Button.jsx";
import ButtonLink from "../components/ButtonLink.jsx";
import CartLine from "../components/CartLine.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import LoadingMessage from "../components/LoadingMessage.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useCartDetails } from "../hooks/useCartDetails.js";

export default function CartPage() {
  const { user } = useAuth();
  const { cartLines, totalCoins, hasProblem, isLoading, errorMessage } = useCartDetails();
  const navigate = useNavigate();

  if (user?.role === "ADMIN") {
    return <ErrorMessage>Admin accounts cannot place orders.</ErrorMessage>;
  }

  if (isLoading) {
    return <LoadingMessage />;
  }

  if (errorMessage) {
    return <ErrorMessage>{errorMessage}</ErrorMessage>;
  }

  if (cartLines.length === 0) {
    return (
      <div className="space-y-4 py-8 text-center">
        <h1 className="text-2xl font-bold">Your cart is empty</h1>
        <ButtonLink to="/">Browse products</ButtonLink>
      </div>
    );
  }

  return (
    <>
      <h1 className="mb-6 text-2xl font-bold">Your cart</h1>

      <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
        {cartLines.map((line) => (
          <CartLine key={line.productId} line={line} />
        ))}
      </ul>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <p className="text-xl font-bold">Total: {totalCoins} coins</p>
        <Button onClick={() => navigate("/checkout")} disabled={hasProblem}>
          Go to checkout
        </Button>
      </div>

      {hasProblem && (
        <p className="mt-2 text-right text-sm text-red-700">
          Fix the items marked in red before checkout.
        </p>
      )}
    </>
  );
}
