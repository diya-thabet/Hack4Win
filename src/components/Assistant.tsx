"use client";

// Patient information assistant. It informs, it does not diagnose.
import { useState } from "react";

export function Assistant() {
  const [prompt, setPrompt] = useState("");
  const [answer, setAnswer] = useState("");
  const [source, setSource] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function ask(event: React.FormEvent) {
    event.preventDefault();
    if (!prompt.trim() || busy) return;
    setBusy(true);
    setAnswer("");
    setSource(null);
    try {
      const response = await fetch("/api/generate", { method: "POST", body: JSON.stringify({ prompt }) });
      if (!response.ok || !response.body) throw new Error("Request failed");
      setSource(response.headers.get("X-Answer-Source"));
      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        setAnswer((previous) => previous + value);
      }
    } catch {
      setAnswer("Une erreur est survenue. Veuillez réessayer.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-2xl border border-stone-200 dark:border-white/10 bg-white dark:bg-white/5 p-5">
      <h2 className="font-semibold">Assistant du patient</h2>
      <p className="text-xs text-stone-600 dark:text-stone-400">Information et sensibilisation. Ne remplace pas un médecin.</p>
      <form onSubmit={ask} className="mt-3 flex gap-2">
        <input
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          placeholder="Pourquoi surveiller ma température ?"
          aria-label="Votre question"
          className="min-w-0 flex-1 rounded-full border border-stone-300 dark:border-white/15 bg-white dark:bg-white/5 px-4 py-2 outline-none focus:border-amber-500"
        />
        <button disabled={busy} className="rounded-full bg-orange-700 text-white px-5 font-semibold hover:bg-orange-600 disabled:opacity-50">
          {busy ? "..." : "Demander"}
        </button>
      </form>
      {answer && (
        <p aria-live="polite" className="mt-3 whitespace-pre-wrap leading-relaxed">
          {answer}
          {source && <span className="block text-right text-xs text-stone-500 dark:text-stone-400">{source}</span>}
        </p>
      )}
    </section>
  );
}
