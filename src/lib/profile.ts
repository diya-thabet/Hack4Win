// Rules for the forms. They return codes; each language has its own words.
export type ProfileInput = { name: string; age: number; city: string; context: string; history: string };
export type FieldError = "required" | "age" | "long" | "email" | "password";
export type Errors<T> = Partial<Record<keyof T, FieldError>>;

const MAX_TEXT = 160;
export const MIN_PASSWORD = 10;

export function validateProfile(input: ProfileInput): Errors<ProfileInput> {
  const errors: Errors<ProfileInput> = {};
  if (!input.name.trim()) errors.name = "required";
  if (!Number.isInteger(input.age) || input.age < 0 || input.age > 120) errors.age = "age";
  for (const key of ["name", "city", "context", "history"] as const)
    if (input[key].length > MAX_TEXT) errors[key] = "long";
  return errors;
}

export type AccountInput = { name: string; email: string; password: string };

export function validateAccount({ name, email, password }: AccountInput): Errors<AccountInput> {
  const errors: Errors<AccountInput> = {};
  if (!name.trim()) errors.name = "required";
  if (name.length > MAX_TEXT) errors.name = "long";
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "email";
  if (password.length < MIN_PASSWORD || password.length > 200) errors.password = "password";
  return errors;
}
