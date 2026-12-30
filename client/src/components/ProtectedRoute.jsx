import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import ErrorMessage from "./ErrorMessage.jsx";
import LoadingMessage from "./LoadingMessage.jsx";

// This only controls what the browser shows. The backend checks the user again
// on every request, because frontend code can be changed by anyone.
export default function ProtectedRoute({ allowedRole, children }) {
  const { user, isLoadingUser } = useAuth();
  const location = useLocation();

  if (isLoadingUser) {
    return <LoadingMessage />;
  }

  if (!user) {
    // Remember this page so the user can return to it after logging in.
    return <Navigate to="/login" replace state={{ returnTo: location.pathname }} />;
  }

  if (user.role !== allowedRole) {
    return <ErrorMessage>You do not have access to this page.</ErrorMessage>;
  }

  return children;
}
