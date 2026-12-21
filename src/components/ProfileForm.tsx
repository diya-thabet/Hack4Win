"use client";

// Edit the digital profile of a patient.
import { useState } from "react";
import { validateProfile, type ProfileErrors, type ProfileInput } from "@/lib/profile";
import { BUTTON, BUTTON_QUIET } from "./Card";

const FIELDS = [
  ["name", "Nom"],
  ["age", "Âge"],
  ["city", "Ville"],
  ["context", "Situation actuelle"],
  ["history", "Antécédents (problèmes de santé passés)"],
] as const;

type Props = { initial: ProfileInput; onSave: (profile: ProfileInput) => void; onCancel: () => void };

export function ProfileForm({ initial, onSave, onCancel }: Props) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<ProfileErrors>({});

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const found = validateProfile(values);
    setErrors(found);
    if (Object.keys(found).length === 0) onSave(values);
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-3">
      {FIELDS.map(([key, label]) => (
        <label key={key} className="block text-sm">
          {label}
          <input
            type={key === "age" ? "number" : "text"}
            value={values[key]}
            onChange={(e) => setValues({ ...values, [key]: key === "age" ? Number(e.target.value) : e.target.value })}
            aria-invalid={Boolean(errors[key])}
            className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 dark:border-white/15 dark:bg-stone-900"
          />
          {errors[key] && <span className="text-red-700 dark:text-red-400">{errors[key]}</span>}
        </label>
      ))}
      <div className="flex gap-2">
        <button className={BUTTON}>Enregistrer</button>
        <button type="button" onClick={onCancel} className={BUTTON_QUIET}>
          Annuler
        </button>
      </div>
    </form>
  );
}
