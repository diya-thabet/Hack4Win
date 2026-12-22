/** Sends JSON and returns the answer, or null if anything went wrong. */
export async function post<T>(path: string, body: unknown): Promise<T | null> {
  const response = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
  return response?.ok ? response.json() : null;
}
