"use client";

// The AI conversation. It informs, it does not diagnose. Nothing is stored.
import { Phone } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useWords } from "@/i18n/client";
import type { ChatMessage, Source } from "@/lib/ai";
import type { Role } from "@/server/accounts";
import { Epicure } from "./Epicure";

type Line = ChatMessage & { source?: Source; failed?: boolean };

class ChatError extends Error {
  constructor(readonly status: number) {
    super(`Chat answered ${status}`);
  }
}

async function ask(messages: ChatMessage[], lang: string, onWords: (text: string, source: Source) => void) {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ lang, messages: messages.map(({ role, content }) => ({ role, content })) }),
  });
  if (!response.ok || !response.body) throw new ChatError(response.status);
  const source = (response.headers.get("X-Answer-Source") ?? "saved") as Source;
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let text = "";
  for (let part = await reader.read(); !part.done; part = await reader.read()) {
    text += part.value;
    onWords(text, source);
  }
}

function Bubble({ line }: { line: Line }) {
  const { t } = useWords();
  if (line.role === "user") return <li className="bubble bubble-mine">{line.content}</li>;
  return (
    <li className="flex max-w-[70ch] gap-3">
      <Epicure calm={line.source !== "safety" && !line.failed} className="mt-1 size-10 shrink-0" />
      <div>
        <p className="text-lg leading-relaxed whitespace-pre-wrap">{line.content || `${t.chat.thinking}…`}</p>
        {line.source === "safety" && (
          <a href="tel:190" className="btn mt-3 inline-flex items-center gap-2 bg-alert text-paper">
            <Phone className="size-5" aria-hidden /> {t.patient.emergency}
          </a>
        )}
        {line.source && <p className="mt-1 text-sm text-ink-soft">{t.chat[line.source]}</p>}
      </div>
    </li>
  );
}

export function Assistant({ role }: { role: Role }) {
  const { lang, t } = useWords();
  const [lines, setLines] = useState<Line[]>([]);
  const [prompt, setPrompt] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (lines.length > 0) end.current?.scrollIntoView({ block: "end" });
  }, [lines]);

  async function submit(question: string) {
    const content = question.trim();
    if (!content || busy) return;
    const asked: Line[] = [...lines.filter((line) => !line.failed), { role: "user", content }];
    const show = (answer: Partial<Line>) => setLines([...asked, { role: "assistant", content: "", ...answer }]);
    setBusy(true);
    setPrompt("");
    show({});
    try {
      await ask(asked, lang, (text, source) => show({ content: text, source }));
    } catch (error) {
      show({ failed: true, content: error instanceof ChatError && error.status === 429 ? t.chat.limit : t.chat.failed });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-[calc(100dvh-11rem)] flex-col lg:min-h-[calc(100dvh-5rem)]">
      <h1 className="page-title">{t.chat.title}</h1>
      <p className="mt-2 max-w-[65ch] text-lg text-ink-soft">{role === "doctor" ? t.chat.doctorText : t.chat.patientText}</p>
      <div className="flex-1 py-8">
        {lines.length === 0 ? (
          <ul className="grid max-w-xl gap-2">
            {(role === "doctor" ? t.chat.doctorIdeas : t.chat.patientIdeas).map((idea) => (
              <li key={idea}>
                <button onClick={() => submit(idea)} className="btn btn-quiet w-full text-start">
                  {idea}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <ul className="space-y-6" aria-live="polite" aria-busy={busy}>
            {lines.map((line, i) => (
              <Bubble key={i} line={line} />
            ))}
          </ul>
        )}
      </div>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          submit(prompt);
        }}
        className="sticky bottom-20 bg-paper pt-2 pb-3 lg:bottom-0"
      >
        <div className="flex gap-2">
          <input
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            placeholder={t.chat.placeholder}
            aria-label={t.chat.placeholder}
            maxLength={1000}
            className="field text-lg"
          />
          <button disabled={busy} className="btn btn-main">
            {t.chat.ask}
          </button>
        </div>
        <p className="mt-2 text-sm text-ink-soft">{t.chat.privacy}</p>
      </form>
      <div ref={end} className="scroll-mb-28 lg:scroll-mb-4" />
    </div>
  );
}
