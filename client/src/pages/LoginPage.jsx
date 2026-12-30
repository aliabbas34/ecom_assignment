import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import Button from "../components/Button.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import FormField from "../components/FormField.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function LoginPage() {
  const { user, login } = useAuth();
  const location = useLocation();
  const [formValues, setFormValues] = useState({ email: "", password: "" });
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // This also moves the user on after a successful login, because "user" is then set.
  if (user) {
    return <Navigate to={location.state?.returnTo ?? "/"} replace />;
  }

  function handleChange(event) {
    setFormValues({ ...formValues, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);

    try {
      await login(formValues);
    } catch (error) {
      setErrorMessage(error.message);
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <h1 className="mb-6 text-2xl font-bold">Log in</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMessage && <ErrorMessage>{errorMessage}</ErrorMessage>}

        <FormField
          label="Email"
          name="email"
          type="email"
          value={formValues.email}
          onChange={handleChange}
          autoComplete="email"
        />
        <FormField
          label="Password"
          name="password"
          type="password"
          value={formValues.password}
          onChange={handleChange}
          autoComplete="current-password"
        />

        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Logging in..." : "Log in"}
        </Button>
      </form>

      <p className="mt-6">
        New here?{" "}
        <Link to="/register" state={location.state} className="text-indigo-700 underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}
