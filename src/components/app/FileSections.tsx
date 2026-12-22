"use client";

// The four sections of a patient's file, for the doctor.
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useWords } from "@/i18n/client";
import type { ClockAction } from "@/lib/clock";
import { deletePatient, savePatient, setClock } from "@/server/file-actions";
import { Assistant } from "../shared/Assistant";
import { Messages } from "../shared/Messages";
import { AlertDetails } from "../twin/AlertDetails";
import { Stage } from "../twin/Stage";
import { Traces } from "../twin/Traces";
import { useFile } from "./FileFrame";
import { InvitePanel } from "./InvitePanel";
import { Listening } from "./Listening";
import { useLive } from "./Live";
import { ProfileForm } from "./ProfileForm";
import { SilentSignal } from "./SilentSignal";

export function FileSummary() {
  const { file, twin } = useFile();
  const { refresh } = useLive();
  // While the slider is dragged, show its hour at once; the server follows.
  const [dragged, setDragged] = useState<number | null>(null);
  const hour = dragged ?? file.hour;

  async function change(action: ClockAction) {
    await setClock(file.id, action);
    await refresh();
    setDragged(null);
  }

  return (
    <div className="space-y-4">
      <Stage
        name={file.name}
        twin={twin}
        hour={hour}
        alerting={twin.firstAlert >= 0 && hour >= twin.firstAlert}
        running={file.running && dragged === null}
        onToggle={() => change({ type: file.running ? "pause" : "start" })}
        onRestart={() => change({ type: "restart" })}
        onSeek={setDragged}
        onSeekEnd={() => dragged !== null && change({ type: "seek", hour: dragged })}
      />
      {twin.firstAlert >= 0 && hour >= twin.firstAlert && <SilentSignal file={file} twin={twin} hour={hour} />}
      {twin.firstAlert >= 0 && hour >= twin.firstAlert && <AlertDetails point={twin.points[hour]} twin={twin} />}
    </div>
  );
}

export function FileMeasures() {
  const { t } = useWords();
  const { file, twin } = useFile();
  return (
    <div>
      <Traces twin={twin} hour={file.hour} />
      <p className="mt-6 text-sm text-ink-soft">{t.twin.simulated}</p>
    </div>
  );
}

export function FileAssistant() {
  const { file } = useFile();
  return <Assistant role="doctor" patient={file.id} />;
}

export function FileMessages() {
  const { t } = useWords();
  const { file } = useFile();
  return (
    <div>
      <Messages file={file} suggestion={file.alerting ? t.messages.suggestion : ""} />
      <Listening id={file.id} />
    </div>
  );
}

function DeleteFile() {
  const { t, to } = useWords();
  const { file } = useFile();
  const { refresh } = useLive();
  const router = useRouter();
  const [asked, setAsked] = useState(false);

  async function remove() {
    await deletePatient(file.id);
    router.push(to("/doctor/patients"));
    await refresh();
  }

  return (
    <section className="border-t border-line pt-8">
      <h2 className="text-2xl font-bold">{t.file.deleteTitle}</h2>
      <p className="mt-1 text-ink-soft">{t.file.deleteText}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {asked ? (
          <>
            <button onClick={remove} className="btn bg-alert text-paper">{t.file.deleteConfirm}</button>
            <button onClick={() => setAsked(false)} className="btn btn-quiet">{t.common.cancel}</button>
          </>
        ) : (
          <button onClick={() => setAsked(true)} className="btn btn-quiet">{t.file.deleteTitle}</button>
        )}
      </div>
    </section>
  );
}

export function FileProfile() {
  const { t } = useWords();
  const { file } = useFile();
  const { refresh } = useLive();
  return (
    <div className="space-y-10">
      <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[1fr_22rem]">
        <ProfileForm
          key={file.id}
          initial={file}
          submitLabel={t.common.save}
          onSubmit={async (profile) => {
            const ok = await savePatient(file.id, profile);
            await refresh();
            return ok;
          }}
        />
        <InvitePanel id={file.id} joined={file.joined} />
      </div>
      <DeleteFile />
    </div>
  );
}
