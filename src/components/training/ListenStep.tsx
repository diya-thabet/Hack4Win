"use client";

import { useState } from "react";
import { useWords } from "@/i18n/client";
import { EMPATHIC, levelOf, MAX_LEVEL, SKILLS, skillsIn, type Skill } from "@/lib/empathy";
import { post } from "@/lib/post";
import { Epicure } from "../shared/Epicure";
import { Term } from "../shared/Term";

export type Practice = { level: number; skills: Skill[] };

export function ListenStep({ onDone }: { onDone: (result: Practice) => void }) {
  const { t, fill, lang } = useWords();
  const words = t.training.listen;
  const [reply, setReply] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Practice | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!reply.trim()) return;
    setBusy(true);
    // Without the network, the word rules answer.
    setResult((await post<Practice>("/api/practice", { reply, lang })) ?? { level: levelOf(reply), skills: skillsIn(reply) });
    setBusy(false);
  }

  return (
    <section className="grid gap-x-12 gap-y-8 rounded-[28px] bg-sheet p-6 sm:p-8 lg:grid-cols-2">
      <div>
        <h1 className="text-[clamp(1.6rem,3vw,2.6rem)] leading-tight font-extrabold">{words.title}</h1>
        <p className="mt-2 text-lg text-ink-soft">{words.intro}</p>
        <p className="bubble bubble-theirs mt-5 text-xl">{words.says}</p>
        <form onSubmit={submit} className="mt-4">
          <textarea value={reply} onChange={(event) => setReply(event.target.value)} aria-label={words.placeholder} placeholder={words.placeholder} rows={4} maxLength={300} className="field text-lg" />
          <button disabled={busy || !reply.trim()} className="btn btn-main mt-3 text-lg">{busy ? `${t.listen.running}…` : words.check}</button>
        </form>
      </div>
      {result && !busy && (
        <div role="status">
          <div className="flex items-center gap-5">
            <Epicure calm={result.level >= EMPATHIC} className="size-20 shrink-0" />
            <div>
              <h2 className="text-3xl leading-tight font-extrabold">{result.level >= EMPATHIC ? words.heard : words.notHeard}</h2>
              <p className="mt-1 text-ink-soft"><Term id="eccs">{fill(t.listen.level, { n: result.level })}</Term>. {t.listen.levels[result.level]}</p>
            </div>
          </div>
          <div className="mt-3 flex gap-1" aria-hidden>
            {Array.from({ length: MAX_LEVEL }, (_, i) => <span key={i} className={`h-2 w-10 rounded-full ${i < result.level ? "bg-calm" : "bg-line"}`} />)}
          </div>
          <h3 className="mt-6 text-lg font-bold"><Term id="nurse">{words.ways}</Term></h3>
          <ul className="mt-2 space-y-2">
            {SKILLS.map((skill) => (
              <li key={skill} className={result.skills.includes(skill) ? "font-semibold" : "text-ink-soft"}>
                {result.skills.includes(skill) ? "✓" : "○"} {t.listen.skills[skill]} : « {t.listen.phrases[skill]} »
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-ink-soft">{words.limit}</p>
          <button onClick={() => onDone(result)} className="btn btn-main mt-5 text-lg">{words.results}</button>
        </div>
      )}
    </section>
  );
}
