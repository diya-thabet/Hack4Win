"use client";

import { motion } from "motion/react";
import { useState } from "react";

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState(false);
  const [source, setSource] = useState<string | null>(null);

  async function ask(event: React.FormEvent) {
    event.preventDefault();
    if (!prompt.trim() || busy) return;
    setBusy(true);
    setAnswer("");
    setSource(null);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        body: JSON.stringify({ prompt }),
      });
      if (!response.ok || !response.body) throw new Error("Request failed");

      setSource(response.headers.get("X-Answer-Source"));

      const reader = response.body
        .pipeThrough(new TextDecoderStream())
        .getReader();
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        setAnswer((previous) => previous + value);
      }
    } catch {
      setAnswer("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-10 bg-slate-950 px-6 py-16 text-white">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="text-center"
      >
        <h1 className="bg-gradient-to-r from-cyan-300 via-violet-300 to-pink-300 bg-clip-text text-5xl font-bold text-transparent sm:text-7xl">
          Hack4Win
        </h1>
        <p className="mt-4 text-lg text-slate-300">
          One sentence that explains our idea to anyone.
        </p>
      </motion.div>

      <form onSubmit={ask} className="flex w-full max-w-2xl gap-3">
        <input
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          placeholder="Ask anything..."
          aria-label="Your question"
          className="flex-1 rounded-full border border-white/15 bg-white/5 px-6 py-4 text-lg outline-none focus:border-violet-400"
        />
        <button
          disabled={busy}
          className="rounded-full bg-violet-500 px-8 text-lg font-semibold transition hover:bg-violet-400 disabled:opacity-50"
        >
          {busy ? "Thinking..." : "Ask"}
        </button>
      </form>

      {answer && (
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          aria-live="polite"
          className="w-full max-w-2xl whitespace-pre-wrap rounded-3xl border border-white/10 bg-white/5 p-8 text-xl leading-relaxed"
        >
          {answer}
          {source && (
            // Small on purpose: for the team, to check the AI is really live.
            <span className="mt-4 block text-right text-xs text-slate-500">
              {source}
            </span>
          )}
        </motion.div>
      )}
    </main>
  );
}
