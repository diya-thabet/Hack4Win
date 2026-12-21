"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertDetails } from "@/components/AlertDetails";
import { Card } from "@/components/Card";
import { Comparison } from "@/components/Comparison";
import { Controls } from "@/components/Controls";
import { Glossary } from "@/components/Glossary";
import { Header } from "@/components/Header";
import { Messages } from "@/components/Messages";
import { PatientList } from "@/components/PatientList";
import { ProfileCard } from "@/components/ProfileCard";
import { StatusBanner } from "@/components/StatusBanner";
import { TwinBody } from "@/components/TwinBody";
import { VitalsGrid } from "@/components/VitalsGrid";
import { EPISODE_HOURS } from "@/lib/patient";
import { PATIENTS, sortByRisk } from "@/lib/roster";
import { useSession } from "@/lib/useSession";
import { alertedAt, buildTwin } from "@/lib/twin";

export default function Doctor() {
  const twins = useMemo(() => Object.fromEntries(PATIENTS.map((p) => [p.id, buildTwin(p.scenario)])), []);
  const [session, dispatch] = useSession();
  const [selected, setSelected] = useState(PATIENTS[0].id);
  const patient = PATIENTS.find((p) => p.id === selected) ?? PATIENTS[0];
  const twin = twins[patient.id];
  const hour = Math.min(session.hour, EPISODE_HOURS);
  const point = twin.points[hour];
  const alertHour = alertedAt(twin, hour);
  const profile = session.profiles[patient.id] ?? patient;

  // Only this screen moves the clock; the patient screen follows it.
  useEffect(() => {
    if (!session.running) return;
    const timer = setTimeout(
      () => dispatch({ type: "advance", last: EPISODE_HOURS, pauseAt: twins[PATIENTS[0].id].firstAlert }),
      350,
    );
    return () => clearTimeout(timer);
  }, [session.running, session.hour, dispatch, twins]);

  const rows = sortByRisk(
    PATIENTS.map((p) => ({
      id: p.id,
      name: (session.profiles[p.id] ?? p).name,
      context: (session.profiles[p.id] ?? p).context,
      alerting: alertedAt(twins[p.id], hour) !== null,
      unusual: twins[p.id].points[hour].unusual,
    })),
  );

  return (
    <div className="flex flex-1 flex-col bg-stone-50 text-stone-900 dark:bg-stone-950 dark:text-stone-100">
      <Header />
      <main className="mx-auto w-full max-w-7xl space-y-5 p-5">
        <PatientList rows={rows} selected={patient.id} onSelect={setSelected} />
        <Controls
          hour={hour}
          last={EPISODE_HOURS}
          running={session.running}
          onToggle={() => dispatch({ type: "toggle" })}
          onRestart={() => dispatch({ type: "restart" })}
        />
        <div className="grid gap-5 lg:grid-cols-[300px_1fr]">
          <aside className="space-y-4">
            <ProfileCard
              key={patient.id}
              profile={profile}
              onSave={(next) => dispatch({ type: "saveProfile", id: patient.id, profile: next })}
            />
            <Card>
              <TwinBody point={point} />
            </Card>
          </aside>
          <div className="space-y-4">
            <StatusBanner
              alert={alertHour !== null}
              title={alertHour !== null ? "Attention : son état change" : "Tout est comme d'habitude"}
              detail={
                alertHour !== null
                  ? "Plusieurs mesures s'éloignent de ses valeurs habituelles. Un soignant doit vérifier."
                  : "Le jumeau compare chaque mesure aux habitudes de ce patient."
              }
            />
            <Comparison point={point} alertHour={alertHour} />
            {alertHour !== null && <AlertDetails point={point} twin={twin} />}
            <Messages
              me="doctor"
              messages={session.messages.filter((m) => m.patientId === patient.id)}
              suggestion={alertHour !== null ? "Bonjour, comment vous sentez-vous ? Je souhaite vérifier vos mesures." : ""}
              onSend={(text) => dispatch({ type: "send", message: { from: "doctor", patientId: patient.id, text } })}
            />
            <VitalsGrid twin={twin} hour={hour} />
            <Glossary />
          </div>
        </div>
      </main>
    </div>
  );
}
