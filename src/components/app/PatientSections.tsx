"use client";

// The patient's space: one face, few words, large buttons.
import { HeartPulse, Smile, Thermometer, Wind } from "lucide-react";
import { useState } from "react";
import { useWords } from "@/i18n/client";
import { isEmergency } from "@/lib/emergency";
import { KEYS } from "@/lib/patient";
import { level } from "@/lib/reading";
import { join, type FormProblem } from "@/server/auth-actions";
import { send } from "@/server/file-actions";
import { EmergencyCall, EmergencyNotice } from "../shared/Emergency";
import { Epicure } from "../shared/Epicure";
import { Field } from "../shared/Field";
import { Messages } from "../shared/Messages";
import { Term, TERM_OF } from "../shared/Term";
import { Gauge } from "../twin/Gauge";
import { FileProvider, useFile } from "./FileFrame";
import { useLive } from "./Live";

function JoinForm() {
  const { t } = useWords();
  const { refresh } = useLive();
  const [code, setCode] = useState("");
  const [problem, setProblem] = useState<FormProblem | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const result = await join(code).catch(() => "unavailable" as const);
    setProblem(result);
    if (!result) await refresh();
  }

  return (
    <form onSubmit={submit} className="max-w-md space-y-5 py-8">
      <Epicure className="w-32" />
      <h1 className="page-title">{t.patient.joinTitle}</h1>
      <p className="text-lg text-ink-soft">{t.patient.joinText}</p>
      <Field name="code" label={t.auth.code} value={code} onChange={(e) => setCode(e.target.value)} error={problem ? t.errors[problem] : undefined} dir="ltr" autoComplete="off" />
      <button className="btn btn-main">{t.patient.join}</button>
    </form>
  );
}

/** Every patient page needs a file: without one, ask for the doctor's code. */
export function WithMyFile({ children }: { children: React.ReactNode }) {
  const [file] = useLive().files;
  return file ? <FileProvider file={file}>{children}</FileProvider> : <JoinForm />;
}

const FEELINGS = [["well", Smile], ["fever", Thermometer], ["pain", HeartPulse], ["breath", Wind]] as const;

function Feelings() {
  const { t, fill } = useWords();
  const { file } = useFile();
  const { refresh } = useLive();
  const [note, setNote] = useState("");
  const [danger, setDanger] = useState(false);

  async function tell(text: string) {
    setDanger(isEmergency(text)); // at once, even if the network is slow
    const ok = await send(file.id, text).catch(() => false);
    setNote(ok ? fill(t.patient.sent, { text }) : t.errors.unavailable);
    await refresh();
  }

  return (
    <section>
      <h2 className="text-2xl font-bold">{t.patient.feelTitle}</h2>
      <div className="mt-4 grid grid-cols-2 gap-3">
        {FEELINGS.map(([key, Icon]) => (
          <button key={key} onClick={() => tell(t.patient.feelings[key])} className="btn btn-quiet flex min-h-28 flex-col items-start justify-between text-start text-lg">
            <Icon className="size-7 text-calm" aria-hidden /> {t.patient.feelings[key]}
          </button>
        ))}
      </div>
      {danger && <EmergencyNotice />}
      <p role="status" className="mt-4 min-h-6 font-medium">{note}</p>
    </section>
  );
}

export function PatientToday() {
  const { t, fill } = useWords();
  const { file, twin } = useFile();
  const calm = !file.alerting;
  return (
    <div className="grid items-center gap-x-20 gap-y-10 lg:min-h-[75dvh] lg:grid-cols-2">
      <div className="text-center">
        <Epicure calm={calm} pulse={twin.points[file.hour].vitals.hr} className="mx-auto w-44 lg:w-64" />
        <div role={calm ? "status" : "alert"}>
          <p className="mt-4 text-lg text-ink-soft">{fill(t.patient.hello, { name: file.name })}</p>
          <h1 className="page-title mt-1">{calm ? t.patient.calm : t.patient.changed}</h1>
          <p className="mt-2 text-lg text-ink-soft">{calm ? t.patient.calmText : t.patient.changedText}</p>
        </div>
        <p className="mt-6">
          <EmergencyCall strong={!calm} />
        </p>
      </div>
      <Feelings />
    </div>
  );
}

export function PatientMeasures() {
  const { t, n } = useWords();
  const { file, twin } = useFile();
  const point = twin.points[file.hour];
  return (
    <div className="max-w-3xl">
      <h1 className="page-title">{t.patient.measuresTitle}</h1>
      <p className="mt-2 text-lg text-ink-soft">{t.patient.measuresText}</p>
      <ul className="mt-6 divide-y divide-line border-y border-line">
        {KEYS.map((key) => {
          const state = level(point.z[key]);
          return (
            <li key={key} className="grid items-center gap-x-8 gap-y-2 py-5 sm:grid-cols-[1fr_1fr]">
              <div className="flex items-baseline justify-between gap-4 text-lg">
                <Term id={TERM_OF[key]}>{t.vitals[key].name}</Term>
                <span dir="ltr" className="carved text-2xl font-bold tabular-nums">
                  {n(point.vitals[key])} <span className="text-base font-medium text-ink-soft">{t.vitals[key].unit}</span>
                </span>
              </div>
              <div>
                <Gauge z={point.z[key]} />
                <p className={state === "usual" ? "text-ink-soft" : "font-semibold text-alert"}>{t.levels[state]}</p>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mt-5 text-sm text-ink-soft">{t.twin.simulated}</p>
    </div>
  );
}

export function PatientMessages() {
  const { t } = useWords();
  const { file } = useFile();
  return (
    <div>
      <h1 className="page-title">{t.messages.title}</h1>
      <Messages file={file} />
    </div>
  );
}
