"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useWords } from "@/i18n/client";
import { createPatient } from "@/server/file-actions";
import { Choice } from "../shared/Choice";
import { Hint } from "../shared/Hint";
import { useLive } from "./Live";
import { ProfileForm } from "./ProfileForm";

export function NewPatient() {
  const { t, to } = useWords();
  const { refresh } = useLive();
  const router = useRouter();
  const [complication, setComplication] = useState(false);

  return (
    <div>
      <h1 className="page-title">{t.file.newTitle}</h1>
      <p className="mt-2 mb-8 text-ink-soft">{t.auth.noRealData}</p>
      <ProfileForm
        submitLabel={t.file.create}
        onSubmit={async (profile) => {
          const id = await createPatient(profile, complication);
          if (!id) return false;
          await refresh();
          router.push(to(`/doctor/patients/${id}/profile`));
          return true;
        }}
      >
        <fieldset>
          <legend className="font-medium">{t.file.sensor} <Hint id="sensor" /></legend>
          <p className="mb-2 text-sm text-ink-soft">{t.file.sensorText}</p>
          <div className="grid gap-2 sm:grid-cols-2">
            <Choice name="sensor" label={t.file.sensorStable} checked={!complication} onChange={() => setComplication(false)} />
            <Choice name="sensor" label={t.file.sensorComplication} checked={complication} onChange={() => setComplication(true)} />
          </div>
        </fieldset>
      </ProfileForm>
    </div>
  );
}
