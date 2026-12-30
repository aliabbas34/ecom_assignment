import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiPost } from "../api.js";
import Button from "../components/Button.jsx";
import ButtonLink from "../components/ButtonLink.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import FormField from "../components/FormField.jsx";
import LoadingMessage from "../components/LoadingMessage.jsx";
import OrderSummary from "../components/OrderSummary.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import { useCartDetails } from "../hooks/useCartDetails.js";

const emptyAddress = {
  fullName: "",
  phone: "",
  addressLine: "",
  city: "",
  state: "",
  pinCode: "",
};

export default function CheckoutPage() {
  const { user, refreshUser } = useAuth();
  const { cartItems, clearCart } = useCart();
  const cartDetails = useCartDetails();
  const navigate = useNavigate();
  const [address, setAddress] = useState(emptyAddress);
  const [errorMessage, setErrorMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  // The balance may have changed since the app was opened, for example in another tab.
  useEffect(() => {
    refreshUser();
  }, []);

  function handleChange(event) {
    setAddress({ ...address, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage("");
    setFieldErrors({});
    setIsPlacingOrder(true);

    try {
      // Prices are not sent, because the backend always reads them from the database.
      const data = await apiPost("/orders", { items: cartItems, shippingAddress: address });
      navigate(`/orders/${data.order.id}`, { replace: true });
      clearCart();
    } catch (error) {
      setErrorMessage(error.message);
      setFieldErrors(error.fieldErrors);
      setIsPlacingOrder(false);
    }

    // Shows the new balance after an order, or the correct one if the order failed.
    refreshUser();
  }

  if (cartDetails.isLoading) {
    return <LoadingMessage />;
  }

  if (cartDetails.errorMessage) {
    return <ErrorMessage>{cartDetails.errorMessage}</ErrorMessage>;
  }

  if (cartItems.length === 0) {
    return (
      <div className="space-y-4 py-8 text-center">
        <h1 className="text-2xl font-bold">Your cart is empty</h1>
        <ButtonLink to="/">Browse products</ButtonLink>
      </div>
    );
  }

  if (cartDetails.hasProblem) {
    return (
      <div className="space-y-4">
        <ErrorMessage>Some items in your cart are not available in that quantity.</ErrorMessage>
        <ButtonLink to="/cart">Review cart</ButtonLink>
      </div>
    );
  }

  const hasEnoughCoins = user.coinBalance >= cartDetails.totalCoins;

  return (
    <>
      <h1 className="mb-6 text-2xl font-bold">Checkout</h1>

      <form onSubmit={handleSubmit} className="grid items-start gap-8 md:grid-cols-2">
        <section className="space-y-4">
          <h2 className="text-lg font-bold">Shipping address</h2>

          <FormField
            label="Full name"
            name="fullName"
            value={address.fullName}
            onChange={handleChange}
            errorMessage={fieldErrors.fullName}
            autoComplete="name"
          />
          <FormField
            label="Phone (10 digits)"
            name="phone"
            type="tel"
            value={address.phone}
            onChange={handleChange}
            errorMessage={fieldErrors.phone}
            autoComplete="tel-national"
          />
          <FormField
            label="Address"
            name="addressLine"
            value={address.addressLine}
            onChange={handleChange}
            errorMessage={fieldErrors.addressLine}
            autoComplete="street-address"
          />
          <FormField
            label="City"
            name="city"
            value={address.city}
            onChange={handleChange}
            errorMessage={fieldErrors.city}
            autoComplete="address-level2"
          />
          <FormField
            label="State"
            name="state"
            value={address.state}
            onChange={handleChange}
            errorMessage={fieldErrors.state}
            autoComplete="address-level1"
          />
          <FormField
            label="PIN code (6 digits)"
            name="pinCode"
            value={address.pinCode}
            onChange={handleChange}
            errorMessage={fieldErrors.pinCode}
            autoComplete="postal-code"
          />
        </section>

        <section className="space-y-4 rounded-lg border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold">Order summary</h2>

          <OrderSummary
            lines={cartDetails.cartLines.map((line) => ({
              id: line.productId,
              name: line.product.name,
              quantity: line.quantity,
              price: line.product.price,
            }))}
            totalLabel="Order total"
            totalCoins={cartDetails.totalCoins}
          />

          <p className="flex justify-between">
            <span>Your coin balance</span>
            <span>{user.coinBalance} coins</span>
          </p>

          {!hasEnoughCoins && (
            <ErrorMessage>
              You do not have enough coins for this order.{" "}
              <Link to="/cart" className="underline">
                Change your cart
              </Link>
            </ErrorMessage>
          )}

          {errorMessage && <ErrorMessage>{errorMessage}</ErrorMessage>}

          <Button type="submit" disabled={isPlacingOrder || !hasEnoughCoins}>
            {isPlacingOrder ? "Placing order..." : "Place order"}
          </Button>
        </section>
      </form>
    </>
  );
}
