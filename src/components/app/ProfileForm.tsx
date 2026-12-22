"use client";

// Create or edit a patient's file.
import { useState } from "react";
import { useWords } from "@/i18n/client";
import { validateProfile, type Errors, type ProfileInput } from "@/lib/profile";
import { Field } from "../shared/Field";

const FIELDS = ["name", "age", "city", "context", "history"] as const;
type Values = Record<(typeof FIELDS)[number], string>;

type Props = {
  initial?: ProfileInput;
  submitLabel: string;
  children?: React.ReactNode;
  /** Returns false when the server refused. */
  onSubmit: (profile: ProfileInput) => Promise<boolean>;
};

const toValues = (profile?: ProfileInput): Values => ({
  name: profile?.name ?? "", age: profile ? String(profile.age) : "", city: profile?.city ?? "", context: profile?.context ?? "", history: profile?.history ?? "",
});

export function ProfileForm({ initial, submitLabel, children, onSubmit }: Props) {
  const { t } = useWords();
  const [values, setValues] = useState(() => toValues(initial));
  const [errors, setErrors] = useState<Errors<ProfileInput>>({});
  const [state, setState] = useState<"idle" | "busy" | "saved" | "failed">("idle");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const profile = { ...values, age: values.age.trim() === "" ? NaN : Number(values.age) };
    const found = validateProfile(profile);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setState("busy");
    setState(await onSubmit(profile).then((ok) => (ok ? "saved" : "failed"), () => "failed"));
  }

  return (
    <form onSubmit={submit} noValidate className="max-w-xl space-y-5">
      {FIELDS.map((key) => (
        <Field
          key={key}
          id={`profile-${key}`}
          label={t.file[key]}
          inputMode={key === "age" ? "numeric" : undefined}
          value={values[key]}
          onChange={(event) => {
            setValues({ ...values, [key]: event.target.value });
            setState("idle");
          }}
          error={errors[key] && t.errors[errors[key]]}
        />
      ))}
      {children}
      <div className="flex items-center gap-4">
        <button disabled={state === "busy"} className="btn btn-main">
          {submitLabel}
        </button>
        <span role="status">
          {state === "saved" && t.common.saved}
          {state === "failed" && <span className="text-alert">{t.errors.unavailable}</span>}
        </span>
      </div>
    </form>
  );
}
