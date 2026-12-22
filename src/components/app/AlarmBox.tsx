"use client";

// The alarm box on the doctor's desk: who it watches, how it is linked, and a
// copy of its screen that also works without the real one.
import { useState } from "react";
import { useWords } from "@/i18n/client";
import { formatTime } from "@/i18n/format";
import { screenOf } from "@/lib/box";
import { sortByRisk } from "@/lib/roster";
import { linkBox, seen, unlinkBox, watch } from "@/server/file-actions";
import { Hint } from "../shared/Hint";
import { useLive, type FileNow } from "./Live";

const SILENT_MS = 20_000; // no question from the box for this long: something is wrong

function Watched({ file }: { file: FileNow }) {
  const { t, fill, lang } = useWords();
  const { refresh } = useLive();
  const [wanted, setWanted] = useState<boolean | null>(null); // shown at once, before the server answers
  const { alarm } = file;
  if (!alarm) return null;

  async function change(on: boolean) {
    setWanted(on);
    await watch(file.id, on).catch(() => false);
    await refresh();
    setWanted(null);
  }

  const words = { calm: t.doctor.usual, ringing: t.box.levels[alarm.level - 1], seen: alarm.seenAt ? fill(t.box.seenAt, { time: formatTime(alarm.seenAt, lang) }) : "" };
  return (
    <li>
      <label className="flex cursor-pointer items-center gap-4 rounded-[14px] px-3 py-4 hover:bg-sheet">
        <input type="checkbox" checked={wanted ?? alarm.on} onChange={(event) => change(event.target.checked)} className="size-6 shrink-0 accent-calm" />
        <span className="min-w-0 flex-1">
          <span className="block text-lg font-bold">{file.name}</span>
          <span className="text-ink-soft">{file.context}</span>
        </span>
        <span className={`text-end ${alarm.state === "ringing" ? "font-semibold text-alert" : "text-ink-soft"}`}>{words[alarm.state]}</span>
      </label>
    </li>
  );
}

/** The same words as on the real screen, letter for letter. */
function BoxScreen() {
  const { t, lang } = useWords();
  const { files, refresh } = useLive();
  const [failed, setFailed] = useState(false);
  const screen = screenOf(files, lang);

  async function press() {
    setFailed(!(await seen(screen.alert).catch(() => false)));
    await refresh();
  }

  return (
    <div className="film rounded-[20px] p-6">
      <div className="flex items-center gap-5">
        <span aria-hidden className={`size-6 shrink-0 rounded-full ${screen.ring ? "animate-pulse bg-alert" : "bg-line"}`} />
        <p dir="ltr" lang={lang === "en" ? "en" : "fr"} role="status" className="min-h-[6.5rem] flex-1 rounded-lg bg-sheet px-4 py-3 font-mono text-lg leading-snug whitespace-pre">
          {[screen.line1, screen.line2, screen.line3, screen.line4].join("\n")}
        </p>
      </div>
      <button onClick={press} disabled={!screen.ring} className="btn btn-main mt-5 w-full disabled:opacity-40">{t.box.press}</button>
      {failed && <p role="alert" className="mt-3 font-semibold text-alert">{t.errors.unavailable}</p>}
      <p className="mt-3 text-sm text-ink-soft">{t.box.copy}</p>
    </div>
  );
}

function LinkBox() {
  const { t, fill, lang } = useWords();
  const { box, now, refresh } = useLive();
  const [refused, setRefused] = useState(false);

  async function link(form: FormData) {
    setRefused(!(await linkBox(String(form.get("code") ?? "")).catch(() => false)));
    await refresh();
  }

  if (box) {
    const talking = box.seenAt !== null && now - new Date(box.seenAt).getTime() < SILENT_MS;
    const state = talking ? t.box.connected : box.seenAt ? fill(t.box.lost, { time: formatTime(box.seenAt, lang) }) : t.box.waiting;
    return (
      <div className="mt-6">
        <p role="status" className="text-lg font-semibold">{state}</p>
        <button onClick={async () => { await unlinkBox(); await refresh(); }} className="btn btn-quiet mt-3">{t.box.unlink}</button>
      </div>
    );
  }
  return (
    <form action={link} className="mt-6">
      <p className="font-semibold"><label htmlFor="box-code">{t.box.code}</label> <Hint id="boxCode" /></p>
      <p className="mt-1 text-ink-soft">{t.box.codeHint}</p>
      <div className="mt-3 flex gap-2">
        <input id="box-code" name="code" required minLength={10} maxLength={40} dir="ltr" autoComplete="off" autoCapitalize="characters" spellCheck={false} aria-invalid={refused} className="field min-w-0 flex-1" />
        <button className="btn btn-main">{t.box.link}</button>
      </div>
      {refused && <p role="alert" className="mt-2 font-semibold text-alert">{t.box.refused}</p>}
    </form>
  );
}

export function AlarmBox() {
  const { t } = useWords();
  const { files } = useLive();
  return (
    <div>
      <h1 className="page-title">{t.box.title}</h1>
      <p className="mt-2 max-w-[60ch] text-lg text-ink-soft">{t.box.intro}</p>
      <div className="mt-8 grid gap-x-12 gap-y-10 lg:grid-cols-[1fr_22rem]">
        <section>
          <h2 className="text-2xl font-bold">{t.box.choose} <Hint id="degrees" /></h2>
          <ul className="mt-3 divide-y divide-line border-y border-line">
            {sortByRisk(files).map((file) => <Watched key={file.id} file={file} />)}
          </ul>
          <dl className="mt-6 space-y-1 text-ink-soft">
            {t.box.meaning.map((meaning, i) => (
              <div key={meaning} className="flex gap-2">
                <dt className="font-semibold text-ink">{i + 1}/3</dt>
                <dd>{meaning}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section>
          <BoxScreen />
          <LinkBox />
        </section>
      </div>
    </div>
  );
}
