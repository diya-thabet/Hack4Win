"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertDetails } from "@/components/AlertDetails";
import { Glossary } from "@/components/Glossary";
import { Messages } from "@/components/Messages";
import { PatientTabs } from "@/components/PatientTabs";
import { ProfileCard } from "@/components/ProfileCard";
import { Stage } from "@/components/Stage";
import { Traces } from "@/components/Traces";
import { EPISODE_HOURS } from "@/lib/patient";
import { PATIENTS, sortByRisk } from "@/lib/roster";
import { alertedAt, buildTwin } from "@/lib/twin";
import { useSession } from "@/lib/useSession";

const QUESTION = "Bonjour, comment vous sentez-vous ? Je souhaite vérifier vos mesures.";

export default function Doctor() {
  const twins = useMemo(() => Object.fromEntries(PATIENTS.map((p) => [p.id, buildTwin(p.scenario)])), []);
  const [session, dispatch] = useSession();
  const [selected, setSelected] = useState(PATIENTS[0].id);
  const patient = PATIENTS.find((p) => p.id === selected) ?? PATIENTS[0];
  const twin = twins[patient.id];
  const hour = Math.min(session.hour, EPISODE_HOURS);
  const alerting = alertedAt(twin, hour) !== null;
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
    <main className="mx-auto w-full max-w-[1400px] space-y-4 px-3 pb-12 sm:px-8">
      <PatientTabs rows={rows} selected={patient.id} onSelect={setSelected} />
      <Stage
        name={profile.name}
        twin={twin}
        hour={hour}
        alerting={alerting}
        running={session.running}
        onToggle={() => dispatch({ type: "toggle" })}
        onRestart={() => dispatch({ type: "restart" })}
        onSeek={(next) => dispatch({ type: "seek", hour: next })}
      />
      {alerting && <AlertDetails point={twin.points[hour]} twin={twin} />}
      <div className="grid gap-x-14 gap-y-10 px-2 pt-4 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-8">
          <Traces twin={twin} hour={hour} />
          <Glossary />
        </div>
        <aside className="space-y-10">
          <Messages
            me="doctor"
            messages={session.messages.filter((m) => m.patientId === patient.id)}
            suggestion={alerting ? QUESTION : ""}
            onSend={(text) => dispatch({ type: "send", message: { from: "doctor", patientId: patient.id, text } })}
          />
          <ProfileCard
            key={patient.id}
            profile={profile}
            onSave={(next) => dispatch({ type: "saveProfile", id: patient.id, profile: next })}
          />
          <p className="text-sm text-ink-soft">Patients fictifs, données simulées. Les messages restent dans ce navigateur.</p>
        </aside>
      </div>
    </main>
  );
}
