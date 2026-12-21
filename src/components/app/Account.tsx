"use client";

import { useState } from "react";
import { useWords } from "@/i18n/client";
import { deleteAccount, logout, type FormProblem } from "@/server/auth-actions";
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
      <section className="border-t border-line pt-8">
        <h2 className="text-2xl font-bold">{t.account.deleteTitle}</h2>
        <p className="mt-1 text-ink-soft">{user.role === "doctor" ? t.account.deleteDoctor : t.account.deletePatient}</p>
        <DeleteAccount />
      </section>
    </div>
  );
}
