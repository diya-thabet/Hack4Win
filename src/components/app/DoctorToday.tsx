"use client";

// Only what needs attention now. Everything else is one click away.
import Link from "next/link";
import { useWords } from "@/i18n/client";
import { formatTime } from "@/i18n/format";
import { Epicure } from "../shared/Epicure";
import { DangerMessage } from "./DangerMessage";
import { useLive } from "./Live";
import { PatientRow } from "./PatientRow";

export function DoctorToday() {
  const { t, to, fill, lang } = useWords();
  const { files, user } = useLive();
  const alerts = files.filter((file) => file.alerting);
  const changed = files.filter((file) => file.changed);
  const wrote = files.filter((file) => !file.alerting && file.unread > 0);
  const firstDemo = user.sandbox ? files[0] : undefined;

  if (files.length === 0)
    return (
      <div className="flex flex-col items-start gap-5 py-10">
        <Epicure className="w-32" />
        <h1 className="page-title">{t.doctor.emptyTitle}</h1>
        <p className="max-w-[55ch] text-lg text-ink-soft">{t.doctor.emptyText}</p>
        <Link href={to("/doctor/patients/new")} className="btn btn-main">
          {t.doctor.add}
        </Link>
      </div>
    );

  const title =
    alerts.length === 0 ? t.doctor.calmTitle : alerts.length === 1 ? t.doctor.alertTitleOne : fill(t.doctor.alertTitle, { n: alerts.length });
  return (
    <div className="space-y-12">
      <div className="flex flex-wrap items-center gap-x-10 gap-y-5" role={alerts.length > 0 ? "alert" : "status"}>
        <Epicure calm={alerts.length === 0} pulse={alerts.length > 0 ? 80 : 62} className="w-32 sm:w-44" />
        <div>
          <h1 className="page-title max-w-[20ch]">{title}</h1>
          <p className="mt-2 max-w-[50ch] text-lg text-ink-soft">{alerts.length > 0 ? t.doctor.alertText : t.doctor.calmText}</p>
        </div>
      </div>

      {files.map((file) => file.danger && <DangerMessage key={file.id} file={file} />)}

      {changed.length > 0 && (
        <ul className="space-y-3">
          {changed.map((file) => (
            <li key={file.id} className="flex flex-wrap items-center justify-between gap-4 rounded-[20px] bg-alert-soft p-6">
              <div>
                <h2 className="text-2xl font-bold">{file.name}</h2>
                <p>{file.context}</p>
                <p className="mt-1 font-semibold text-alert">{fill(t.doctor.since, { n: file.firstAlert })}</p>
                {file.alarm?.on && file.alarm.seenAt && <p>{fill(t.box.seenAt, { time: formatTime(file.alarm.seenAt, lang) })}</p>}
              </div>
              <Link href={to(`/doctor/patients/${file.id}`)} className="btn btn-main">
                {t.doctor.open}
              </Link>
            </li>
          ))}
        </ul>
      )}

      {wrote.length > 0 && (
        <section>
          <h2 className="mb-2 text-2xl font-bold">{t.messages.title}</h2>
          {wrote.map((file) => (
            <PatientRow key={file.id} file={file} />
          ))}
        </section>
      )}

      <div className="flex flex-wrap items-center gap-x-6 gap-y-4 border-t border-line pt-6">
        <p className="text-lg">{fill(t.doctor.followed, { n: files.length })}</p>
        <Link href={to("/doctor/patients")} className="btn btn-quiet">
          {t.doctor.seeAll}
        </Link>
        {firstDemo && alerts.length === 0 && (
          <Link href={to(`/doctor/patients/${firstDemo.id}`)} className="font-medium text-calm underline underline-offset-4">
            {fill(t.doctor.demoHint, { name: firstDemo.name })}
          </Link>
        )}
      </div>
    </div>
  );
}
