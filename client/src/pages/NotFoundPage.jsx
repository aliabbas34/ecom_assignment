import ButtonLink from "../components/ButtonLink.jsx";

export default function NotFoundPage() {
  return (
    <div className="space-y-4 py-8 text-center">
      <h1 className="text-2xl font-bold">Page not found</h1>
      <ButtonLink to="/">Browse products</ButtonLink>
    </div>
  );
}
