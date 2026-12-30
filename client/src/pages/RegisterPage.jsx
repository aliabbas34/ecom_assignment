import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import Button from "../components/Button.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import FormField from "../components/FormField.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function RegisterPage() {
  const { user, register } = useAuth();
  const location = useLocation();
  const [formValues, setFormValues] = useState({ name: "", email: "", password: "" });
  const [errorMessage, setErrorMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // This also moves the user on after registering, because "user" is then set.
  if (user) {
    return <Navigate to={location.state?.returnTo ?? "/"} replace />;
  }

  function handleChange(event) {
    setFormValues({ ...formValues, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage("");
    setFieldErrors({});
    setIsSubmitting(true);

    try {
      await register(formValues);
    } catch (error) {
      setErrorMessage(error.message);
      setFieldErrors(error.fieldErrors);
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <h1 className="mb-2 text-2xl font-bold">Create an account</h1>
      <p className="mb-6 text-slate-600">You start with 1000 coins to spend.</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMessage && <ErrorMessage>{errorMessage}</ErrorMessage>}

        <FormField
          label="Name"
          name="name"
          value={formValues.name}
          onChange={handleChange}
          errorMessage={fieldErrors.name}
          autoComplete="name"
        />
        <FormField
          label="Email"
          name="email"
          type="email"
          value={formValues.email}
          onChange={handleChange}
          errorMessage={fieldErrors.email}
          autoComplete="email"
        />
        <FormField
          label="Password (at least 8 characters)"
          name="password"
          type="password"
          value={formValues.password}
          onChange={handleChange}
          errorMessage={fieldErrors.password}
          autoComplete="new-password"
        />

        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Creating account..." : "Create account"}
        </Button>
      </form>

      <p className="mt-6">
        Already have an account?{" "}
        <Link to="/login" state={location.state} className="text-indigo-700 underline">
          Log in
        </Link>
      </p>
    </div>
  );
}
