import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { apiGet } from "../api.js";
import ButtonLink from "../components/ButtonLink.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import LoadingMessage from "../components/LoadingMessage.jsx";
import OrderSummary from "../components/OrderSummary.jsx";

export default function OrderConfirmationPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function loadOrder() {
      try {
        const data = await apiGet(`/orders/${id}`);
        setOrder(data.order);
      } catch (error) {
        setErrorMessage(error.message);
      }
    }

    loadOrder();
  }, [id]);

  if (errorMessage) {
    return <ErrorMessage>{errorMessage}</ErrorMessage>;
  }

  if (!order) {
    return <LoadingMessage />;
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Thank you for your order</h1>
        <p className="mt-1 text-slate-600">Order number {order.id}</p>
      </div>

      <section className="rounded-lg border border-slate-200 bg-white p-6">
        <h2 className="mb-2 text-lg font-bold">Items</h2>
        <OrderSummary
          lines={order.items.map((item) => ({
            id: item.id,
            name: item.product.name,
            quantity: item.quantity,
            price: item.priceAtPurchase,
          }))}
          totalLabel="Coins paid"
          totalCoins={order.totalCoins}
        />
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-6">
        <h2 className="mb-2 text-lg font-bold">Shipping to</h2>
        <address className="not-italic">
          {order.fullName}
          <br />
          {order.addressLine}
          <br />
          {order.city}, {order.state} {order.pinCode}
          <br />
          Phone: {order.phone}
        </address>
      </section>

      <ButtonLink to="/">Continue shopping</ButtonLink>
    </div>
  );
}
