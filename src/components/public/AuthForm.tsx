"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useWords } from "@/i18n/client";
import { login, signup, type AuthState } from "@/server/auth-actions";
import { Choice } from "../shared/Choice";
import { Epicure } from "../shared/Epicure";
import { Field } from "../shared/Field";

type Props = { mode: "login" | "signup"; code?: string };

export function AuthForm({ mode, code = "" }: Props) {
  const { lang, t, to } = useWords();
  const isSignup = mode === "signup";
  const start: AuthState = { errors: {}, values: { name: "", email: "", role: code ? "patient" : "doctor", code } };
  const [{ errors, values }, action, busy] = useActionState(isSignup ? signup : login, start);
  const words = (problem?: keyof typeof t.errors) => (problem ? t.errors[problem] : undefined);

  return (
    <main className="mx-auto grid w-full max-w-5xl flex-1 items-center gap-x-20 px-5 py-8 md:grid-cols-[1fr_26rem]">
      <div className="hidden text-center md:block">
        <Epicure calm={!errors.form} pulse={62} className="mx-auto w-full max-w-72" />
      </div>
      <form action={action} key={JSON.stringify(values)} noValidate className="space-y-5">
        <h1 className="page-title">{isSignup ? t.auth.signupTitle : t.auth.loginTitle}</h1>
        <input type="hidden" name="lang" value={lang} />
        {isSignup && (
          <>
            <fieldset>
              <legend className="mb-1 font-medium">{t.auth.iAm}</legend>
              <div className="grid grid-cols-2 gap-2">
                <Choice name="role" value="doctor" defaultChecked={values.role === "doctor"} label={t.auth.doctor} text={t.auth.doctorText} />
                <Choice name="role" value="patient" defaultChecked={values.role === "patient"} label={t.auth.patient} text={t.auth.patientText} />
              </div>
            </fieldset>
            <Field name="name" label={t.auth.name} defaultValue={values.name} autoComplete="name" error={words(errors.name)} />
          </>
        )}
        <Field name="email" type="email" dir="ltr" label={t.auth.email} defaultValue={values.email} autoComplete="email" error={words(errors.email)} />
        <Field
          name="password"
          type="password"
          dir="ltr"
          label={t.auth.password}
          autoComplete={isSignup ? "new-password" : "current-password"}
          hint={isSignup ? t.auth.passwordHint : undefined}
          error={words(errors.password)}
        />
        {isSignup && (
          <div className="patient-only">
            <Field name="code" dir="ltr" label={t.auth.code} hint={t.auth.codeHint} defaultValue={values.code} autoComplete="off" />
          </div>
        )}
        {errors.form && <p role="alert" className="rounded-[10px] bg-alert-soft p-3 font-medium">{words(errors.form)}</p>}
        <button disabled={busy} className="btn btn-main w-full text-lg">{isSignup ? t.nav.signup : t.nav.login}</button>
        {isSignup && <p className="text-sm text-ink-soft">{t.auth.noRealData}</p>}
        <p>
          {isSignup ? t.auth.hasAccount : t.auth.noAccount}{" "}
          <Link href={to(isSignup ? "/login" : "/signup")} className="font-semibold text-calm underline underline-offset-4">
            {isSignup ? t.nav.login : t.nav.signup}
          </Link>
        </p>
      </form>
    </main>
  );
}
