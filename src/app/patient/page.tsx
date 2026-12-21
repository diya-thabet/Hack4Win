"use client";

// The patient's phone screen: one face, few words, large buttons.
import { HeartPulse, Phone, Smile, Thermometer, Wind } from "lucide-react";
import { useMemo } from "react";
import { Assistant } from "@/components/Assistant";
import { Epicure } from "@/components/Epicure";
import { Gauge } from "@/components/Gauge";
import { Messages } from "@/components/Messages";
import { format } from "@/lib/explain";
import { EPISODE_HOURS, KEYS, LABELS } from "@/lib/patient";
import { PATIENTS } from "@/lib/roster";
import { alertedAt, buildTwin, type Point } from "@/lib/twin";
import { useSession } from "@/lib/useSession";

const FEELINGS = [
  { text: "Je vais bien", Icon: Smile },
  { text: "J'ai de la fièvre", Icon: Thermometer },
  { text: "J'ai mal", Icon: HeartPulse },
  { text: "J'ai du mal à respirer", Icon: Wind },
];

function EmergencyCall({ strong }: { strong: boolean }) {
  return (
    <a
      href="tel:190"
      className={`btn flex items-center justify-center gap-3 border-2 border-alert text-lg ${strong ? "bg-alert text-paper" : "text-alert"}`}
    >
      <Phone className="size-5" aria-hidden /> Urgence : appeler le SAMU, 190
    </a>
  );
}

function MyMeasures({ point }: { point: Point }) {
  return (
    <section>
      <h2 className="text-2xl font-bold">Mes mesures</h2>
      <p className="mt-1 text-ink-soft">La zone au centre est votre habitude.</p>
      <ul className="mt-4 space-y-4">
        {KEYS.map((key) => (
          <li key={key}>
            <p className="flex items-baseline justify-between gap-3">
              <span>{LABELS[key].name}</span>
              <span className="text-lg font-bold tabular-nums">
                {format(point.vitals[key])} <span className="text-sm font-medium text-ink-soft">{LABELS[key].unit}</span>
              </span>
            </p>
            <Gauge z={point.z[key]} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function PatientScreen() {
  const me = PATIENTS[0];
  const twin = useMemo(() => buildTwin(me.scenario), [me]);
  const [session, dispatch] = useSession();
  const hour = Math.min(session.hour, EPISODE_HOURS);
  const point = twin.points[hour];
  const alerting = alertedAt(twin, hour) !== null;
  const send = (text: string) => dispatch({ type: "send", message: { from: "patient", patientId: me.id, text } });

  return (
    <main className="mx-auto grid w-full max-w-5xl gap-x-20 gap-y-10 px-5 pt-2 pb-12 lg:grid-cols-[22rem_1fr] lg:pt-8">
      <div className="space-y-6 lg:sticky lg:top-8 lg:self-start">
        <Epicure calm={!alerting} pulse={point.vitals.hr} className="mx-auto w-48 lg:w-64" />
        <div role={alerting ? "alert" : "status"} className="text-center">
          <p className="text-ink-soft">Bonjour {(session.profiles[me.id] ?? me).name}</p>
          <h1 className="mt-1 text-3xl leading-tight font-extrabold">
            {alerting ? "Vos mesures ont changé" : "Votre corps va comme d'habitude"}
          </h1>
          <p className="mt-2 text-ink-soft">
            {alerting ? "Votre équipe reçoit l'alerte. Dites-lui comment vous vous sentez." : "Rien à faire, continuez votre journée."}
          </p>
        </div>
        <EmergencyCall strong={alerting} />
      </div>
      <div className="space-y-10">
        <section>
          <h2 className="text-2xl font-bold">Comment vous sentez-vous ?</h2>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {FEELINGS.map(({ text, Icon }) => (
              <button key={text} onClick={() => send(text)} className="btn btn-quiet flex min-h-24 flex-col items-start justify-between text-left">
                <Icon className="size-6 text-calm" aria-hidden /> {text}
              </button>
            ))}
          </div>
        </section>
        <Messages me="patient" messages={session.messages.filter((m) => m.patientId === me.id)} onSend={send} />
        <MyMeasures point={point} />
        <Assistant />
      </div>
    </main>
  );
}
