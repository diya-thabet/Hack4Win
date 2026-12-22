"use client";

// Everything known about a patient, numbered and linked. The AI reads the same
// list; the doctor's decisions are kept with the facts they rested on.
import { Link2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useWords } from "@/i18n/client";
import { GROUPS, type Factor, type Link } from "@/lib/facts";
import { post } from "@/lib/post";
import { decide } from "@/server/file-actions";
import type { Decision } from "@/server/patients";
import { Hint } from "../shared/Hint";
import { Markdown } from "../shared/Markdown";
import { useFile } from "./FileFrame";

type Known = { factors: Factor[]; links: Link[]; decisions: Decision[] };

function Facts({ factors }: { factors: Factor[] }) {
  const { t } = useWords();
  return (
    <div className="grid gap-x-12 gap-y-7 md:grid-cols-2">
      {GROUPS.filter((group) => factors.some((factor) => factor.group === group)).map((group) => (
        <section key={group}>
          <h3 className="text-lg font-bold">{t.context.groups[group]}</h3>
          <ul className="mt-2 space-y-2">
            {factors.filter((factor) => factor.group === group).map(({ id, text }) => (
              <li key={id} className="flex gap-3">
                <Number id={id} />
                <span dir="auto" className="min-w-0 break-words">{text}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

const Number = ({ id }: { id: number }) => (
  <span className="mt-0.5 inline-flex h-6 min-w-6 shrink-0 items-center justify-center rounded-md bg-calm-soft px-1 text-sm font-bold tabular-nums">{id}</span>
);

function Links({ links }: { links: Link[] }) {
  const { t } = useWords();
  if (links.length === 0) return <p className="mt-2 text-ink-soft">{t.context.noLinks}</p>;
  return (
    <ul className="mt-3 space-y-3">
      {links.map(({ text, from }) => (
        <li key={text} className="flex items-start gap-3 text-lg">
          <Link2 className="mt-1 size-5 shrink-0 text-calm" aria-hidden />
          <span>
            {text} <span className="inline-flex gap-1 align-middle">{from.map((id) => <Number key={id} id={id} />)}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

function Analysis({ id }: { id: string }) {
  const { t, lang } = useWords();
  const [state, setState] = useState<"idle" | "busy" | "failed">("idle");
  const [written, setWritten] = useState<{ body: string; source: "live" | "saved" } | null>(null);

  async function run() {
    setState("busy");
    const answer = await post<{ body: string; source: "live" | "saved" }>("/api/context", { patient: id, lang });
    if (answer) setWritten(answer);
    setState(answer ? "idle" : "failed");
  }

  return (
    <div className="mt-6">
      <button onClick={run} disabled={state === "busy"} className="btn btn-main">
        {state === "busy" ? `${t.context.analysing}…` : t.context.analyse}
      </button>
      {state === "failed" && <p role="alert" className="mt-2 text-alert">{t.errors.unavailable}</p>}
      {written && (
        <div aria-live="polite" className="mt-5 border-t border-line pt-5">
          <Markdown>{written.body}</Markdown>
          <p className="mt-4 text-sm text-ink-soft">{t.chat[written.source]}. {t.report.human}</p>
        </div>
      )}
    </div>
  );
}

function Decisions({ decisions, onSaved }: { decisions: Decision[]; onSaved: () => Promise<void> }) {
  const { t, fill, lang } = useWords();
  const { file } = useFile();
  const [text, setText] = useState("");
  const [failed, setFailed] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!text.trim()) return;
    const ok = await decide(file.id, text, lang).catch(() => false);
    setFailed(!ok);
    if (ok) setText("");
    await onSaved();
  }

  return (
    <section className="rounded-[20px] bg-sheet p-6 sm:p-8">
      <h2 className="text-2xl font-bold">{t.context.decide} <Hint id="decision" /></h2>
      <p className="mt-1 text-ink-soft">{t.context.decideHint}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {t.context.ideas.map((idea) => (
          <button key={idea} onClick={() => setText(idea)} className="btn btn-quiet">{idea}</button>
        ))}
      </div>
      <form onSubmit={submit} className="mt-3 flex gap-2">
        <input value={text} onChange={(event) => setText(event.target.value)} aria-label={t.context.decide} maxLength={300} className="field" />
        <button className="btn btn-main">{t.common.save}</button>
      </form>
      {failed && <p role="alert" className="mt-2 text-alert">{t.errors.unavailable}</p>}
      <h3 className="mt-7 text-lg font-bold">{t.context.decisions}</h3>
      {decisions.length === 0 && <p className="text-ink-soft">{t.context.noDecision}</p>}
      <ul className="mt-2 divide-y divide-line">
        {decisions.toReversed().map((decision) => (
          <li key={decision.id} className="py-3">
            <p className="text-lg font-medium">{fill(t.context.decided, { n: decision.hour, text: decision.text })}</p>
            <details className="mt-1">
              <summary className="cursor-pointer text-ink-soft underline underline-offset-4">{fill(t.context.basedOn, { n: decision.facts.length })}</summary>
              <div className="mt-4 text-sm"><Facts factors={decision.facts} /></div>
            </details>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Overview() {
  const { t, lang } = useWords();
  const { file } = useFile();
  const [known, setKnown] = useState<Known | null>(null);
  const { id, hour, last, signals } = file;

  const load = useCallback(async () => {
    const response = await fetch(`/api/context?patient=${id}&lang=${lang}`).catch(() => null);
    if (response?.ok) setKnown(await response.json());
  }, [id, lang]);

  // Read again when the hour moves or the patient says something.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state changes only after the answer arrives
    load();
  }, [load, hour, last, signals.length]);

  if (!known) return <p className="py-6 text-ink-soft">{t.common.loading}…</p>;
  return (
    <div className="space-y-4">
      <section className="rounded-[20px] bg-sheet p-6 sm:p-8">
        <h2 className="text-3xl font-extrabold">{t.context.title} <Hint id="facts" /></h2>
        <p className="mt-1 mb-7 max-w-[65ch] text-lg text-ink-soft">{t.context.intro}</p>
        <Facts factors={known.factors} />
        {!file.aiReads && <p className="mt-6 font-medium">{t.privacy.refused}</p>}
      </section>
      <section className="rounded-[20px] bg-sheet p-6 sm:p-8">
        <h2 className="text-2xl font-bold">{t.context.linksHead} <Hint id="links" /></h2>
        <Links links={known.links} />
        <Analysis id={id} />
      </section>
      <Decisions decisions={known.decisions} onSaved={load} />
    </div>
  );
}
