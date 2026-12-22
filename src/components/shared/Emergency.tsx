"use client";

import { Phone } from "lucide-react";
import { useWords } from "@/i18n/client";
import { isDistress } from "@/lib/emergency";

export function EmergencyCall({ strong = true }: { strong?: boolean }) {
  const { t } = useWords();
  return (
    <a href="tel:190" className={`btn inline-flex items-center gap-3 border-2 border-alert text-lg ${strong ? "bg-alert text-paper" : "text-alert"}`}>
      <Phone className="size-5 shrink-0" aria-hidden /> {t.patient.emergency}
    </a>
  );
}

/** Shown when a patient's own words describe a danger: do not wait for a reply. */
export function EmergencyNotice({ text, told }: { text: string; told: boolean }) {
  const { t } = useWords();
  return (
    <div role="alert" className="mt-4 space-y-3 rounded-[14px] bg-alert-soft p-5">
      <p className="text-lg font-semibold">{isDistress(text) ? t.chat.distress : t.chat.emergency}</p>
      {told && <p>{t.chat.told}</p>}
      <EmergencyCall />
    </div>
  );
}
