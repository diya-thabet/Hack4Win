"use client";

// Reports about one patient. The AI drafts; the doctor corrects, then
// validates. Only then is a report final.
import { Check, Pencil, Printer, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useWords } from "@/i18n/client";
import { formatDate } from "@/i18n/format";
import { removeReport, saveReportText, validateReport } from "@/server/file-actions";
import type { Report } from "@/server/patients";
import { Hint } from "../shared/Hint";
import { Markdown } from "../shared/Markdown";
import { useFile } from "./FileFrame";
import { useLive } from "./Live";

function Editor({ report, onDone }: { report: Report; onDone: () => Promise<void> }) {
  const { t } = useWords();
  const [body, setBody] = useState(report.body);
  const [failed, setFailed] = useState(false);

  async function save() {
    if (await saveReportText(report.id, body).catch(() => false)) await onDone();
    else setFailed(true);
  }

  return (
    <div>
      <textarea value={body} onChange={(event) => setBody(event.target.value)} aria-label={t.report.edit} rows={22} maxLength={12000} className="field leading-relaxed" />
      {failed && <p role="alert" className="mt-2 text-alert">{t.errors.unavailable}</p>}
      <div className="mt-3 flex gap-2">
        <button onClick={save} className="btn btn-main">{t.common.save}</button>
        <button onClick={onDone} className="btn btn-quiet">{t.common.cancel}</button>
      </div>
    </div>
  );
}

function Sheet({ report, onChange }: { report: Report; onChange: () => Promise<void> }) {
  const { t, lang, fill } = useWords();
  const { user } = useLive();
  const { file } = useFile();
  const [editing, setEditing] = useState(false);
  const final = report.validated !== null;

  async function act(action: (id: string) => Promise<boolean>) {
    await action(report.id).catch(() => false);
    await onChange();
  }

  return (
    <article className="report-sheet min-w-0 rounded-[20px] bg-sheet p-6 sm:p-9">
      <header className="mb-6 border-b border-line pb-5">
        <h2 className="text-3xl font-extrabold">{file.name}</h2>
        <p className="mt-1 text-ink-soft">
          {formatDate(report.at, lang)}, {fill(t.report.at, { n: report.hour })}
        </p>
        <p className={`mt-3 w-fit rounded-lg px-3 py-1.5 font-semibold ${final ? "bg-calm text-paper" : "bg-calm-soft"}`}>
          {final ? fill(t.report.validated, { name: user.name, date: formatDate(report.validated!, lang) }) : t.report.draft}
          <span className="no-print"> <Hint id="report" /></span>
        </p>
      </header>

      {editing ? (
        <Editor
          report={report}
          onDone={async () => {
            await onChange();
            setEditing(false);
          }}
        />
      ) : (
        <Markdown>{report.body}</Markdown>
      )}

      <footer className="mt-8 border-t border-line pt-5 text-sm text-ink-soft">
        <p>
          {t.chat[report.source]}. {report.removed > 0 && `${fill(t.report.removed, { n: report.removed })}. `}
          {t.report.human} {t.report.fictional}
        </p>
        {!editing && (
          <div className="no-print mt-4 flex flex-wrap items-center gap-2 text-base text-ink">
            {!final && (
              <button onClick={() => act(validateReport)} className="btn btn-main flex items-center gap-2">
                <Check className="size-5" aria-hidden /> {t.report.validate}
              </button>
            )}
            {!final && (
              <button onClick={() => setEditing(true)} className="btn btn-quiet flex items-center gap-2">
                <Pencil className="size-5" aria-hidden /> {t.report.edit}
              </button>
            )}
            <button onClick={() => window.print()} className="btn btn-quiet flex items-center gap-2">
              <Printer className="size-5" aria-hidden /> {t.report.print}
            </button>
            {!final && (
              <button onClick={() => act(removeReport)} className="btn btn-quiet flex items-center gap-2">
                <Trash2 className="size-5" aria-hidden /> {t.common.delete}
              </button>
            )}
          </div>
        )}
        {!final && !editing && <p className="no-print mt-3">{t.report.lockNote}</p>}
      </footer>
    </article>
  );
}

export function Reports() {
  const { t, lang, fill } = useWords();
  const { file } = useFile();
  const [reports, setReports] = useState<Report[] | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const { id } = file;

  const load = useCallback(async () => {
    const response = await fetch(`/api/reports?patient=${id}`).catch(() => null);
    setFailed(!response?.ok);
    if (response?.ok) setReports(await response.json());
  }, [id]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state changes only after the answer arrives
    load();
  }, [load]);

  async function create() {
    setBusy(true);
    const response = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ patient: id, lang }),
    }).catch(() => null);
    if (response?.ok) setOpen((await response.json()).id);
    await load();
    setFailed(!response?.ok);
    setBusy(false);
  }

  const shown = reports?.find((report) => report.id === open) ?? reports?.[0];
  return (
    <div className="grid items-start gap-8 lg:grid-cols-[17rem_1fr]">
      <div className="no-print">
        <button onClick={create} disabled={busy} className="btn btn-main w-full">
          {busy ? `${t.report.creating}…` : t.report.create}
        </button>
        {failed && <p role="alert" className="mt-3 text-alert">{t.report.failed}</p>}
        <p className="mt-4 text-sm text-ink-soft">{t.report.intro}</p>
        <ul className="mt-5 space-y-1">
          {reports?.map((report) => (
            <li key={report.id}>
              <button onClick={() => setOpen(report.id)} aria-current={report.id === shown?.id ? "page" : undefined} className="section-link flex w-full items-center justify-between gap-3 text-start">
                <span>
                  {formatDate(report.at, lang)}
                  <span className="block text-sm">{fill(t.report.at, { n: report.hour })}</span>
                </span>
                {report.validated ? <Check className="size-5 shrink-0" aria-label={t.report.validate} /> : <Pencil className="size-4 shrink-0" aria-label={t.report.draft} />}
              </button>
            </li>
          ))}
        </ul>
      </div>
      {shown ? <Sheet key={shown.id} report={shown} onChange={load} /> : reports && <p className="py-3 text-lg text-ink-soft">{t.report.empty}</p>}
    </div>
  );
}
