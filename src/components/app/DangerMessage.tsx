"use client";

// The patient wrote words of danger. It stays in front of the doctor until a
// human says "I am taking care of it".
import Link from "next/link";
import { useState } from "react";
import { useWords } from "@/i18n/client";
import { formatTime } from "@/i18n/format";
import { takeCare } from "@/server/file-actions";
import { useLive, type FileNow } from "./Live";

export function DangerMessage({ file }: { file: FileNow }) {
  const { t, to, lang, fill } = useWords();
  const { refresh } = useLive();
  const [failed, setFailed] = useState(false);
  if (!file.danger) return null;

  async function care() {
    setFailed(!(await takeCare(file.id).catch(() => false)));
    await refresh();
  }

  return (
    <section role="alert" className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 rounded-[20px] border-2 border-alert bg-alert-soft p-6">
      <div className="max-w-[60ch]">
        <h2 className="text-2xl font-bold text-alert">{fill(t.doctor.dangerTitle, { name: file.name })}</h2>
        <p className="mt-1 text-xl">
          « {file.danger.text} » <time dateTime={file.danger.at} className="text-base text-ink-soft">{formatTime(file.danger.at, lang)}</time>
        </p>
        <p className="mt-1">{t.doctor.dangerText}</p>
        {failed && <p className="mt-2 font-semibold text-alert">{t.errors.unavailable}</p>}
      </div>
      <div className="flex flex-wrap gap-2">
        <Link href={to(`/doctor/patients/${file.id}/messages`)} className="btn btn-main">{t.doctor.dangerReply}</Link>
        <button onClick={care} className="btn btn-quiet">{t.doctor.dangerCare}</button>
      </div>
    </section>
  );
}
