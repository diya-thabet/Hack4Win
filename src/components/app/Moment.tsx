"use client";

// The moment to remember, readable from the back of a room: the patient has
// just said they feel well, and their body disagrees. Opens once per answer.
import { Ear, HeartPulse } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useWords } from "@/i18n/client";
import { FEELINGS } from "@/lib/signals";
import { chime } from "@/lib/sound";
import type { Twin } from "@/lib/twin";
import { Changes } from "../twin/Changes";
import type { FileNow } from "./Live";

export function Moment({ file, twin }: { file: FileNow; twin: Twin }) {
  const { t } = useWords();
  const dialog = useRef<HTMLDialogElement>(null);
  const said = file.signals.filter(({ key }) => (FEELINGS as readonly string[]).includes(key));
  const count = said.length;
  const [seen, setSeen] = useState(count);
  if (count < seen) setSeen(count); // the 48 hours were started again
  const open = file.alerting && count > seen && said[0].key === "well";

  useEffect(() => {
    if (!open) return;
    dialog.current?.showModal();
    chime([520, 390]);
  }, [open]);

  if (!open) return null;
  return (
    <dialog ref={dialog} onClose={() => setSeen(count)} aria-labelledby="moment" className="film m-auto w-[min(76rem,94vw)] max-w-none rounded-[28px] p-6 backdrop:bg-[#06222e]/85 sm:p-10">
      <h2 id="moment" className="text-[clamp(1.8rem,4vw,3.4rem)] leading-tight font-extrabold">{t.silent.opposite}</h2>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-[20px] bg-calm-soft p-6 sm:p-8">
          <p className="flex items-center gap-2 text-xl text-ink-soft"><Ear className="size-6" aria-hidden /> {t.silent.feels}</p>
          <p className="mt-4 text-[clamp(2rem,4.5vw,4rem)] leading-tight font-extrabold">« {t.patient.feelings.well} »</p>
        </div>
        <div className="rounded-[20px] bg-alert-soft p-6 sm:p-8">
          <p className="flex items-center gap-2 text-xl text-ink-soft"><HeartPulse className="size-6" aria-hidden /> {t.silent.shows}</p>
          <div className="mt-2 text-2xl"><Changes point={twin.points[file.hour]} twin={twin} /></div>
        </div>
      </div>
      <form method="dialog" className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <p className="text-xl font-medium">{t.silent.why}</p>
        <button autoFocus className="btn btn-main text-lg">{t.silent.close}</button>
      </form>
    </dialog>
  );
}
