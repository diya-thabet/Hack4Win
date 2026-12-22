"use client";

import Link from "next/link";
import { useWords } from "@/i18n/client";
import { Epicure } from "../shared/Epicure";
import type { FileNow } from "./Live";

/** One patient in a list: the face says how they are. */
export function PatientRow({ file }: { file: FileNow }) {
  const { t, to, fill } = useWords();
  return (
    <Link
      href={to(`/doctor/patients/${file.id}`)}
      className="grid grid-cols-[auto_1fr] items-center gap-x-4 rounded-[14px] px-3 py-3 transition-colors hover:bg-sheet md:grid-cols-[auto_14rem_1fr_11rem]"
    >
      <Epicure calm={!file.alerting} className="size-12" />
      <span>
        <span className="block text-lg font-bold">{file.name}</span>
        <span className="text-ink-soft">
          {[fill(t.common.years, { n: file.age }), file.city].filter(Boolean).join(t.common.comma)}
        </span>
      </span>
      <span className="col-start-2 text-ink-soft md:col-start-auto">{file.context}</span>
      <span className="col-start-2 md:col-start-auto md:text-end">
        <span className={file.alerting ? "font-semibold text-alert" : ""}>{file.alerting ? t.doctor.toCheck : t.doctor.usual}</span>
        {file.unread > 0 && <span className="block text-sm font-semibold">{fill(t.doctor.unread, { n: file.unread })}</span>}
      </span>
    </Link>
  );
}
