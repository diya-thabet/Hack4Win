"use client";

// Patient information assistant. It informs, it does not diagnose.
import { useState } from "react";

const SOURCES: Record<string, string> = {
  live: "Réponse de l'IA Fanar, en direct",
  saved: "Réponse préparée à l'avance",
};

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
    <section>
      <h2 className="text-2xl font-bold">Une question sur votre santé ?</h2>
      <p className="mt-1 text-ink-soft">L&apos;assistant explique, il ne remplace pas un médecin.</p>
      <form onSubmit={ask} className="mt-4 flex gap-2">
        <input
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          placeholder="Pourquoi surveiller ma température ?"
          aria-label="Votre question"
          className="field"
        />
        <button disabled={busy} className="btn btn-main">
          {busy ? "Réponse…" : "Demander"}
        </button>
      </form>
      {answer && (
        <div aria-live="polite" className="mt-4">
          <p className="max-w-[65ch] leading-relaxed whitespace-pre-wrap">{answer}</p>
          {source && <p className="mt-2 text-sm text-ink-soft">{SOURCES[source] ?? source}</p>}
        </div>
      )}
    </section>
  );
}
