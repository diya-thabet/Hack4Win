"use client";

// The patient's phone screen: few words, large buttons, one clear status.
import { useMemo } from "react";
import { Assistant } from "@/components/Assistant";
import { Card } from "@/components/Card";
import { Header } from "@/components/Header";
import { Messages } from "@/components/Messages";
import { StatusBanner } from "@/components/StatusBanner";
import { format } from "@/lib/explain";
import { EPISODE_HOURS, KEYS, LABELS } from "@/lib/patient";
import { PATIENTS } from "@/lib/roster";
import { useSession } from "@/lib/useSession";
import { alertedAt, buildTwin } from "@/lib/twin";

const FEELINGS = ["🙂 Je vais bien", "🤒 J'ai de la fièvre", "😣 J'ai mal", "😮‍💨 J'ai du mal à respirer"];

export default function PatientScreen() {
  const me = PATIENTS[0];
  const twin = useMemo(() => buildTwin(me.scenario), [me]);
  const [session, dispatch] = useSession();
  const hour = Math.min(session.hour, EPISODE_HOURS);
  const point = twin.points[hour];
  const alerting = alertedAt(twin, hour) !== null;
  const send = (text: string) => dispatch({ type: "send", message: { from: "patient", patientId: me.id, text } });

  return (
    <div className="flex flex-1 flex-col bg-stone-50 text-stone-900 dark:bg-stone-950 dark:text-stone-100">
      <Header />
      <main className="mx-auto w-full max-w-md space-y-4 p-4">
        <h1 className="text-2xl font-bold">Bonjour {(session.profiles[me.id] ?? me).name}</h1>
        <StatusBanner
          alert={alerting}
          title={alerting ? "Vos mesures ont changé" : "Vos mesures sont habituelles"}
          detail={alerting ? "Votre équipe soignante est prévenue. Dites-nous comment vous vous sentez." : "Continuez comme d'habitude."}
        />
        <a
          href="tel:190"
          className="block rounded-2xl bg-red-700 p-4 text-center text-xl font-bold text-white active:scale-95"
        >
          Urgence : appeler le SAMU 190
        </a>
        <Card>
          <h2 className="font-semibold">Comment vous sentez-vous ?</h2>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {FEELINGS.map((feeling) => (
              <button
                key={feeling}
                onClick={() => send(feeling)}
                className="min-h-20 rounded-2xl border border-stone-300 p-3 font-medium transition hover:bg-stone-100 active:scale-95 dark:border-white/15 dark:hover:bg-white/10"
              >
                {feeling}
              </button>
            ))}
          </div>
        </Card>
        <Card>
          <h2 className="font-semibold">Mes mesures</h2>
          <ul className="mt-2 divide-y divide-stone-200 dark:divide-white/10">
            {KEYS.map((key) => (
              <li key={key} className="flex justify-between gap-3 py-2">
                <span>{LABELS[key].name}</span>
                <span className="font-semibold tabular-nums">
                  {format(point.vitals[key])} {LABELS[key].unit}
                </span>
              </li>
            ))}
          </ul>
        </Card>
        <Messages me="patient" messages={session.messages.filter((m) => m.patientId === me.id)} onSend={send} />
        <Assistant />
      </main>
    </div>
  );
}
