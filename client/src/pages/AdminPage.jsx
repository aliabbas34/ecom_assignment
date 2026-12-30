import { useEffect, useState } from "react";
import { apiGet } from "../api.js";
import ErrorMessage from "../components/ErrorMessage.jsx";
import LoadingMessage from "../components/LoadingMessage.jsx";

export default function AdminPage() {
  const [welcomeMessage, setWelcomeMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function loadWelcomeMessage() {
      try {
        const data = await apiGet("/admin");
        setWelcomeMessage(data.message);
      } catch (error) {
        setErrorMessage(error.message);
      }
    }

    loadWelcomeMessage();
  }, []);

  if (errorMessage) {
    return <ErrorMessage>{errorMessage}</ErrorMessage>;
  }

  if (!welcomeMessage) {
    return <LoadingMessage />;
  }

  return (
    <>
      <h1 className="mb-2 text-2xl font-bold">Admin</h1>
      <p>{welcomeMessage}</p>
    </>
  );
}
