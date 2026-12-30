import { Link } from "react-router-dom";

// Looks like a Button, but goes to another page.
export default function ButtonLink({ to, children }) {
  return (
    <Link
      to={to}
      className="inline-block rounded-md bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700"
    >
      {children}
    </Link>
  );
}
