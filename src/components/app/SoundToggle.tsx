"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useSyncExternalStore } from "react";
import { useWords } from "@/i18n/client";
import { chime, setSound, soundOn } from "@/lib/sound";

const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export function SoundToggle() {
  const { t } = useWords();
  const on = useSyncExternalStore(subscribe, soundOn, () => true);

  function toggle() {
    setSound(!on);
    listeners.forEach((listener) => listener());
    chime(); // heard only when it was just turned on
  }

  const Icon = on ? Volume2 : VolumeX;
  return (
    <button onClick={toggle} aria-pressed={on} aria-label={t.nav.sound} title={t.nav.sound} className="rounded-[10px] p-2.5 text-ink-soft hover:text-ink">
      <Icon className="size-5" aria-hidden />
    </button>
  );
}
