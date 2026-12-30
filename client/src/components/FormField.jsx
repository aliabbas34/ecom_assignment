export default function FormField({
  label,
  name,
  type = "text",
  value,
  onChange,
  errorMessage,
  autoComplete,
}) {
  const errorId = `${name}-error`;

  return (
    <div>
      <label htmlFor={name} className="mb-1 block text-sm font-medium">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        required
        aria-invalid={Boolean(errorMessage)}
        aria-describedby={errorMessage ? errorId : undefined}
        className="w-full rounded-md border border-slate-300 bg-white px-3 py-2"
      />
      {errorMessage && (
        <p id={errorId} className="mt-1 text-sm text-red-700">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
