import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";

export default function Header() {
  const { user, isLoadingUser, logout } = useAuth();
  const { itemCount, clearCart } = useCart();

  const isAdmin = user?.role === "ADMIN";
  const isCustomer = user?.role === "CUSTOMER";

  function handleLogout() {
    // The next person to use this browser should not see this user's cart.
    clearCart();
    logout();
    // A full page load, unlike a React Router link, also forgets which page this user
    // was on. Otherwise the next person to log in could be sent back to it.
    window.location.assign("/");
  }

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-4">
        <Link to="/" className="text-xl font-bold text-indigo-700">
          Coin Store
        </Link>

        <nav className="flex flex-wrap items-center gap-x-5 gap-y-2">
          {isCustomer && (
            <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-medium text-amber-900">
              {user.coinBalance} coins
            </span>
          )}

          {isAdmin && <Link to="/admin">Admin</Link>}

          {!isAdmin && <Link to="/cart">Cart ({itemCount})</Link>}

          {user && (
            <button type="button" onClick={handleLogout} className="cursor-pointer">
              Log out
            </button>
          )}

          {!user && !isLoadingUser && (
            <>
              <Link to="/login">Log in</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
