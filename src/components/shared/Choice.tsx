// A large radio button.
type Props = Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> & { label: string; text?: string };

export function Choice({ label, text, ...input }: Props) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-[10px] border-[1.5px] border-line p-4 transition-colors has-checked:border-calm has-checked:bg-calm-soft has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-calm">
      <input type="radio" className="mt-1 size-4 accent-(--calm)" {...input} />
      <span>
        <span className="block font-semibold">{label}</span>
        {text && <span className="block text-sm text-ink-soft">{text}</span>}
      </span>
    </label>
  );
}
