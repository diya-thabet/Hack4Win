"use client";

// Edit the digital profile of a patient.
import { useState } from "react";
import { validateProfile, type ProfileErrors, type ProfileInput } from "@/lib/profile";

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
    <form onSubmit={submit} noValidate className="mt-3 space-y-3">
      {FIELDS.map(([key, label]) => (
        <label key={key} className="block font-medium">
          {label}
          <input
            type={key === "age" ? "number" : "text"}
            value={values[key]}
            onChange={(e) => setValues({ ...values, [key]: key === "age" ? Number(e.target.value) : e.target.value })}
            aria-invalid={Boolean(errors[key])}
            className="field mt-1 font-normal"
          />
          {errors[key] && <span className="text-alert">{errors[key]}</span>}
        </label>
      ))}
      <div className="flex gap-2">
        <button className="btn btn-main">Enregistrer</button>
        <button type="button" onClick={onCancel} className="btn btn-quiet">
          Annuler
        </button>
      </div>
    </form>
  );
}
