"use client";

import { useState } from "react";
import { useWords } from "@/i18n/client";
import { deleteAccount, logout, type FormProblem } from "@/server/auth-actions";
import { letAiRead } from "@/server/file-actions";
import { Field } from "../shared/Field";
import { useLive } from "./Live";

// A full page load: the next person on this computer finds nothing in memory.
const leave = (home: string) => window.location.replace(home);

function DeleteAccount() {
  const { t, to } = useWords();
  const { user } = useLive();
  const [open, setOpen] = useState(false);
  const [problem, setProblem] = useState<FormProblem | null>(null);

  if (!open)
    return (
      <button onClick={() => setOpen(true)} className="btn btn-quiet mt-4">
        {t.account.deleteTitle}
      </button>
    );
  return (
    <form
      action={async (form) => {
        const refused = await deleteAccount(String(form.get("password") ?? "")).catch(() => "unavailable" as const);
        setProblem(refused);
        if (!refused) leave(to(""));
      }}
      className="mt-4 max-w-sm space-y-4"
    >
      {!user.sandbox && (
        <Field name="password" type="password" autoComplete="current-password" label={t.account.deletePassword} error={problem ? t.errors[problem] : undefined} />
      )}
      <div className="flex gap-2">
        <button className="btn bg-alert text-paper">{t.account.deleteButton}</button>
        <button type="button" onClick={() => setOpen(false)} className="btn btn-quiet">{t.common.cancel}</button>
      </div>
    </form>
  );
}

/** What is kept, who sees it, what the AI receives; the patient can refuse the last. */
function Privacy() {
  const { t } = useWords();
  const { user, files, refresh } = useLive();
  const [failed, setFailed] = useState(false);
  const patient = user.role === "patient";
  const file = patient ? files[0] : undefined;

  async function choose(allowed: boolean) {
    const ok = file ? await letAiRead(file.id, allowed).catch(() => false) : false;
    setFailed(!ok);
    await refresh();
  }

  return (
    <section className="border-t border-line pt-8">
      <h2 className="text-2xl font-bold">{t.privacy.title}</h2>
      <ul className="mt-3 list-disc space-y-2 ps-6">
        {(patient ? t.privacy.patient : t.privacy.doctor).map((line) => <li key={line}>{line}</li>)}
      </ul>
      {file && (
        <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-[14px] bg-calm-soft p-4">
          <input type="checkbox" checked={file.aiReads} onChange={(event) => choose(event.target.checked)} className="mt-1 size-5 shrink-0" />
          <span>
            <span className="font-semibold">{t.privacy.allow}</span>
            <span className="block text-ink-soft">{t.privacy.allowText}</span>
          </span>
        </label>
      )}
      {failed && <p role="alert" className="mt-2 text-alert">{t.errors.unavailable}</p>}
    </section>
  );
}

export function Account() {
  const { t, to } = useWords();
  const { user } = useLive();
  const rows = [
    [t.auth.name, user.name],
    ...(user.sandbox ? [] : [[t.auth.email, user.email]]),
    [t.account.role, user.role === "doctor" ? t.auth.doctor : t.auth.patient],
  ];
  return (
    <div className="max-w-2xl space-y-8">
      <h1 className="page-title">{t.account.title}</h1>
      <dl className="divide-y divide-line border-y border-line">
        {rows.map(([label, value]) => (
          <div key={label} className="grid gap-1 py-4 sm:grid-cols-[14rem_1fr]">
            <dt className="text-ink-soft">{label}</dt>
            <dd className="font-medium">{value}</dd>
          </div>
        ))}
      </dl>
      {user.sandbox && <p>{t.account.sandbox}</p>}
      <button onClick={() => logout().then(() => leave(to("")))} className="btn btn-main">
        {t.nav.logout}
      </button>
      <Privacy />
      <section className="border-t border-line pt-8">
        <h2 className="text-2xl font-bold">{t.account.deleteTitle}</h2>
        <p className="mt-1 text-ink-soft">{user.role === "doctor" ? t.account.deleteDoctor : t.account.deletePatient}</p>
        <DeleteAccount />
      </section>
    </div>
  );
}
