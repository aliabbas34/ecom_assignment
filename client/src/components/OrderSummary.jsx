// Shared by the checkout page and the order confirmation page.
// Each line is { id, name, quantity, price }.
export default function OrderSummary({ lines, totalLabel, totalCoins }) {
  return (
    <div>
      <ul className="divide-y divide-slate-200">
        {lines.map((line) => (
          <li key={line.id} className="flex justify-between gap-4 py-2">
            <span>
              {line.name} × {line.quantity}
            </span>
            <span className="whitespace-nowrap">{line.price * line.quantity} coins</span>
          </li>
        ))}
      </ul>

      <p className="flex justify-between border-t border-slate-300 pt-3 font-bold">
        <span>{totalLabel}</span>
        <span>{totalCoins} coins</span>
      </p>
    </div>
  );
}
