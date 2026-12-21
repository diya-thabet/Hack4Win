// Rules for the patient profile form.
import type { Profile } from "./roster";

export type ProfileInput = Omit<Profile, "id">;
export type ProfileErrors = Partial<Record<keyof ProfileInput, string>>;

const MAX_TEXT = 160;

export function validateProfile(input: ProfileInput): ProfileErrors {
  const errors: ProfileErrors = {};
  if (!input.name.trim()) errors.name = "Le nom est obligatoire.";
  if (!Number.isInteger(input.age) || input.age < 0 || input.age > 120) errors.age = "Âge entre 0 et 120.";
  for (const key of ["name", "city", "context", "history"] as const)
    if (input[key].length > MAX_TEXT) errors[key] = `${MAX_TEXT} caractères au maximum.`;
  return errors;
}
