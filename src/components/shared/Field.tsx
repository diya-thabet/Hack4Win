// One labelled input with its hint and its error.
type Props = React.InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string; error?: string };

export function Field({ label, hint, error, id, ...input }: Props) {
  const field = id ?? input.name;
  const note = error ?? hint;
  return (
    <div>
      <label htmlFor={field} className="font-medium">
        {label}
      </label>
      <input id={field} className="field mt-1" aria-invalid={Boolean(error)} aria-describedby={note ? `${field}-note` : undefined} {...input} />
      {note && (
        <p id={`${field}-note`} className={`mt-1 text-sm ${error ? "text-alert" : "text-ink-soft"}`}>
          {note}
        </p>
      )}
    </div>
  );
}
