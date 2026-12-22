"use client";

// One patient's file: who it is, and its sections.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useMemo } from "react";
import { useWords } from "@/i18n/client";
import { buildTwin, type Twin } from "@/lib/twin";
import { Epicure } from "../shared/Epicure";
import { DangerMessage } from "./DangerMessage";
import { useLive, type FileNow } from "./Live";

const Context = createContext<{ file: FileNow; twin: Twin } | null>(null);
const TABS = [["summary", ""], ["overview", "/overview"], ["measures", "/measures"], ["messages", "/messages"], ["assistant", "/assistant"], ["reports", "/reports"], ["profile", "/profile"]] as const;

/** Learns the twin in the browser once, then shares it with the sections. */
export function FileProvider({ file, children }: { file: FileNow; children: React.ReactNode }) {
  const key = JSON.stringify(file.scenario);
  const twin = useMemo(() => buildTwin(JSON.parse(key)), [key]);
  return <Context value={{ file, twin }}>{children}</Context>;
}

export function useFile() {
  const value = useContext(Context);
  if (!value) throw new Error("useFile needs FileProvider");
  return value;
}

export function FileFrame({ id, children }: { id: string; children: React.ReactNode }) {
  const { t, to } = useWords();
  const { files } = useLive();
  const here = usePathname();
  const file = files.find((candidate) => candidate.id === id);
  const base = to(`/doctor/patients/${id}`);

  if (!file)
    return (
      <div className="flex flex-col items-start gap-5 py-10">
        <h1 className="page-title">{t.common.notFound}</h1>
        <Link href={to("/doctor/patients")} className="btn btn-main">
          {t.doctor.seeAll}
        </Link>
      </div>
    );

  return (
    <FileProvider file={file}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
        <div className="flex items-center gap-3">
          <Epicure calm={!file.alerting} className="size-11 shrink-0" />
          <div>
            <p className="text-xl leading-tight font-bold">{file.name}</p>
            <Link href={to("/doctor/patients")} className="text-ink-soft underline underline-offset-4 hover:text-ink">
              {t.file.back}
            </Link>
          </div>
        </div>
        <nav aria-label={file.name} className="flex flex-wrap gap-1">
          {TABS.map(([name, path]) => (
            <Link key={name} href={base + path} aria-current={here === base + path ? "page" : undefined} className="section-link">
              {t.file.tabs[name]}
              {name === "messages" && file.unread > 0 && ` (${file.unread})`}
            </Link>
          ))}
        </nav>
      </div>
      {file.danger && <div className="mb-5"><DangerMessage file={file} /></div>}
      {children}
    </FileProvider>
  );
}
