"use client";

import Link from "next/link";
import { useWords } from "@/i18n/client";
import { Epicure } from "../shared/Epicure";
import { useLive } from "./Live";

/** The doctor's conversations, unread first. */
export function Inbox() {
  const { t, to, fill } = useWords();
  const { files } = useLive();
  const talks = files.filter((file) => file.last).sort((a, b) => b.unread - a.unread);
  return (
    <div>
      <h1 className="page-title">{t.messages.title}</h1>
      {talks.length === 0 && <p className="mt-4 text-lg text-ink-soft">{t.doctor.noMessages}</p>}
      <ul className="mt-6 divide-y divide-line">
        {talks.map((file) => (
          <li key={file.id}>
            <Link href={to(`/doctor/patients/${file.id}/messages`)} className="flex items-center gap-4 rounded-[14px] px-3 py-4 hover:bg-sheet">
              <Epicure calm={!file.alerting} className="size-11 shrink-0" />
              <span className="min-w-0 flex-1">
                <span className="block text-lg font-bold">{file.name}</span>
                <span className={`block truncate ${file.unread > 0 ? "font-semibold" : "text-ink-soft"}`}>{file.last}</span>
              </span>
              {file.unread > 0 && <span className="shrink-0 text-sm font-semibold">{fill(t.doctor.unread, { n: file.unread })}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
