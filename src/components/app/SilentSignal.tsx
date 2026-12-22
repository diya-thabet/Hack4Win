"use client";

// What the patient feels, next to what their body shows. People often wait
// for pain before they see a doctor: this is where the gap becomes visible.
import { Ear, HeartPulse } from "lucide-react";
import { useState } from "react";
import { useWords } from "@/i18n/client";
import { drivers } from "@/lib/explain";
import { ACTIVITIES, BARRIERS, FEELINGS, latest } from "@/lib/signals";
import type { Twin } from "@/lib/twin";
import { send } from "@/server/file-actions";
import { Hint } from "../shared/Hint";
import type { FileNow } from "./Live";
import { useLive } from "./Live";

function MessageDraft({ file }: { file: FileNow }) {
  const { t, lang } = useWords();
  const { refresh } = useLive();
  const [text, setText] = useState<string | null>(null);
  const [state, setState] = useState<"idle" | "writing" | "sent" | "failed">("idle");

  async function prepare() {
    setState("writing");
    const response = await fetch("/api/draft", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ patient: file.id, lang }),
    }).catch(() => null);
    setState(response?.ok ? "idle" : "failed");
    if (response?.ok) setText((await response.json()).text);
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const ok = await send(file.id, text ?? "").catch(() => false);
    setState(ok ? "sent" : "failed");
    if (ok) setText(null);
    await refresh();
  }

  return (
    <div className="mt-6">
      {text === null ? (
        <button onClick={prepare} disabled={state === "writing"} className="btn btn-main">
          {state === "writing" ? `${t.silent.preparing}…` : t.silent.prepare}
        </button>
      ) : (
        <form onSubmit={submit}>
          <textarea value={text} onChange={(event) => setText(event.target.value)} aria-label={t.messages.placeholder} rows={4} maxLength={500} className="field text-lg leading-relaxed" />
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <button className="btn btn-main">{t.common.send}</button>
            <p className="text-ink-soft">{t.silent.check}</p>
          </div>
        </form>
      )}
      <p role="status" className="mt-2 min-h-6 font-medium">
        {state === "sent" && t.silent.sent}
        {state === "failed" && t.errors.unavailable}
      </p>
    </div>
  );
}

export function SilentSignal({ file, twin, hour }: { file: FileNow; twin: Twin; hour: number }) {
  const { t, fill } = useWords();
  const feeling = latest(file.signals, FEELINGS, hour);
  const barrier = latest(file.signals, BARRIERS, hour);
  const activity = latest(file.signals, ACTIVITIES, hour);
  const title = !feeling ? t.silent.unsaid : feeling.key === "well" ? t.silent.opposite : t.silent.agree;
  return (
    <section aria-live="polite" className="rounded-[20px] bg-sheet p-6 sm:p-8">
      <h2 className="text-[clamp(1.6rem,2.6vw,2.3rem)] leading-tight font-extrabold">{title} <Hint id="silent" /></h2>
      <div className="mt-5 grid gap-px overflow-hidden rounded-[14px] bg-line sm:grid-cols-2">
        <div className="bg-calm-soft p-5">
          <p className="flex items-center gap-2 text-ink-soft"><Ear className="size-5" aria-hidden /> {t.silent.feels}</p>
          <p className="mt-2 text-2xl font-bold">{feeling ? `« ${t.patient.feelings[feeling.key]} »` : t.silent.nothing}</p>
          {feeling && <p className="mt-1 text-ink-soft">{fill(t.silent.at, { n: feeling.hour })}</p>}
        </div>
        <div className="bg-alert-soft p-5">
          <p className="flex items-center gap-2 text-ink-soft"><HeartPulse className="size-5" aria-hidden /> {t.silent.shows}</p>
          <p className="mt-2 text-2xl font-bold text-alert">{fill(t.silent.count, { n: drivers(twin.points[hour], twin).length })}</p>
          <p className="mt-1">{t.silent.why}</p>
        </div>
      </div>
      {barrier && <p className="mt-5 text-lg font-medium">{fill(t.silent.barrier, { text: t.patient.barriers[barrier.key] })}</p>}
      {activity && (
        <div className="mt-4 text-lg">
          <p className="font-medium">{fill(t.context.activity, { text: t.patient.activities[activity.key] })}</p>
          <p className="text-ink-soft">{t.context.links[activity.key]}</p>
        </div>
      )}
      <MessageDraft file={file} />
    </section>
  );
}
