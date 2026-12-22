"use client";

// The AI conversation. It informs, it does not diagnose. Nothing is stored.
import { useEffect, useRef, useState } from "react";
import { useWords } from "@/i18n/client";
import type { ChatMessage, Source } from "@/lib/ai";
import type { Role } from "@/server/accounts";
import { send } from "@/server/file-actions";
import { useLive } from "../app/Live";
import { EmergencyCall } from "./Emergency";
import { Epicure } from "./Epicure";
import { Hint } from "./Hint";
import { Markdown } from "./Markdown";

type Line = ChatMessage & { source?: Source; told?: boolean; failed?: boolean };

class ChatError extends Error {
  constructor(readonly status: number) {
    super(`Chat answered ${status}`);
  }
}

async function ask(messages: ChatMessage[], about: { lang: string; patient?: string }, onWords: (answer: Partial<Line>) => void) {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...about, messages: messages.map(({ role, content }) => ({ role, content })) }),
  });
  if (!response.ok || !response.body) throw new ChatError(response.status);
  const source = (response.headers.get("X-Answer-Source") ?? "saved") as Source;
  const told = response.headers.has("X-Doctor-Told");
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let text = "";
  for (let part = await reader.read(); !part.done; part = await reader.read()) {
    text += part.value;
    onWords({ content: text, source, told });
  }
}

/** The AI is never the last word: one tap brings the question to a human. */
function AskDoctor({ question }: { question: string }) {
  const { t } = useWords();
  const { files, refresh } = useLive();
  const [state, setState] = useState<"idle" | "sent" | "failed">("idle");
  if (files.length === 0) return null;

  async function forward() {
    const ok = await send(files[0].id, question).catch(() => false);
    setState(ok ? "sent" : "failed");
    await refresh();
  }

  if (state === "sent") return <p role="status" className="mt-3 font-medium">{t.chat.toDoctorDone}</p>;
  return (
    <>
      <button onClick={forward} className="btn btn-quiet mt-3">{t.chat.toDoctor}</button>
      {state === "failed" && <p role="alert" className="mt-2 text-alert">{t.errors.unavailable}</p>}
    </>
  );
}

function Bubble({ line, question }: { line: Line; question?: string }) {
  const { t } = useWords();
  if (line.role === "user") return <li className="bubble bubble-mine">{line.content}</li>;
  return (
    <li className="flex max-w-[70ch] gap-3">
      <Epicure calm={line.source !== "safety" && !line.failed} className="mt-1 size-10 shrink-0" />
      <div>
        <div className="text-lg leading-relaxed">{line.content ? <Markdown>{line.content}</Markdown> : `${t.chat.thinking}…`}</div>
        {line.source === "safety" && (
          <p className="mt-3">
            <EmergencyCall />
          </p>
        )}
        {line.told && <p className="mt-3 font-semibold">{t.chat.told}</p>}
        {line.source && <p className="mt-1 text-sm text-ink-soft">{t.chat[line.source]}</p>}
        {question && !line.told && <AskDoctor question={question} />}
      </div>
    </li>
  );
}

/** `patient`: the file already open. Without it, a doctor chooses one here. */
export function Assistant({ role, patient }: { role: Role; patient?: string }) {
  const { lang, t } = useWords();
  const { files } = useLive();
  const [chosen, setChosen] = useState(patient ?? "");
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
      await ask(asked, { lang, patient: chosen || undefined }, show);
    } catch (error) {
      show({ failed: true, content: error instanceof ChatError && error.status === 429 ? t.chat.limit : t.chat.failed });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-[calc(100dvh-11rem)] flex-col lg:min-h-[calc(100dvh-5rem)]">
      <h1 className="page-title">{t.chat.title} <Hint id="assistant" /></h1>
      <p className="mt-2 max-w-[65ch] text-lg text-ink-soft">{role === "doctor" ? t.chat.doctorText : t.chat.patientText}</p>
      {role === "doctor" && <p className="mt-1 text-lg font-semibold">{t.report.human}</p>}
      {role === "doctor" && !patient && files.length > 0 && (
        <label className="mt-5 flex max-w-md flex-col gap-1.5 font-medium">
          {t.chat.about}
          <select
            value={chosen}
            disabled={busy}
            onChange={(event) => {
              setChosen(event.target.value);
              setLines([]); // one conversation never mixes two patients
            }}
            className="field text-lg"
          >
            <option value="">{t.chat.nobody}</option>
            {files.map((file) => (
              <option key={file.id} value={file.id}>{file.name}</option>
            ))}
          </select>
        </label>
      )}
      <div className="flex-1 py-8">
        {lines.length === 0 ? (
          <ul className="grid max-w-xl gap-2">
            {(role === "patient" ? t.chat.patientIdeas : chosen ? t.chat.fileIdeas : t.chat.doctorIdeas).map((idea) => (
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
              <Bubble
                key={i}
                line={line}
                question={role === "patient" && line.role === "assistant" && line.source && !busy ? lines[i - 1].content : undefined}
              />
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
        <p className="mt-2 text-sm text-ink-soft">{role === "patient" ? `${t.chat.privacy} ${t.chat.privacyDanger}` : t.chat.privacy}</p>
      </form>
      <div ref={end} className="scroll-mb-28 lg:scroll-mb-4" />
    </div>
  );
}
