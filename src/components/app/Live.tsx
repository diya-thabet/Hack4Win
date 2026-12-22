"use client";

// Keeps open screens up to date. The server sends each file's clock; the hour
// is computed here, so nothing is written while the simulation runs.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useWords } from "@/i18n/client";
import { HOUR_MS, readClock } from "@/lib/clock";
import { chime } from "@/lib/sound";
import type { User } from "@/server/accounts";
import type { Live, LiveFile } from "@/server/live";
import type { Message } from "@/server/patients";

export type FileNow = LiveFile & { hour: number; running: boolean; /** The twin alerted. */ changed: boolean; /** The doctor is needed: the twin alerted, or the patient wrote a danger. */ alerting: boolean };
type Value = { user: User; files: FileNow[]; box: Live["box"]; now: number; messages: Message[] | null; refresh: () => Promise<void>; watch: (id: string | null) => void };

const Context = createContext<Value | null>(null);
const POLL_MS = 2000;

export function LiveProvider({ user, initial, children }: { user: User; initial: Live; children: React.ReactNode }) {
  const { t } = useWords();
  const [live, setLive] = useState(initial);
  const [now, setNow] = useState(initial.now);
  const [offline, setOffline] = useState(false);
  const watched = useRef<string | null>(null);
  const skew = useRef(0); // server time minus this device's time

  const refresh = useCallback(async () => {
    const id = watched.current;
    try {
      const response = await fetch(`/api/live${id ? `?messages=${id}` : ""}`);
      if (response.status === 401) return window.location.reload(); // the server sends to login
      if (!response.ok) throw new Error(`Live data answered ${response.status}`);
      const next: Live = await response.json();
      if (id !== watched.current) return; // the screen changed meanwhile
      skew.current = next.now - Date.now();
      setNow((time) => Math.max(time, next.now)); // a slow network never moves the clock back
      setLive(next);
      setOffline(false);
    } catch {
      setOffline(true);
    }
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      // A doctor must hear an alert even while looking at another window.
      if (!document.hidden || user.role === "doctor") refresh();
    }, POLL_MS);
    return () => clearInterval(timer);
  }, [refresh, user.role]);

  const files = useMemo(
    () =>
      live.files.map((file) => {
        const clock = readClock(file.clock, now, file.firstAlert);
        const changed = file.firstAlert >= 0 && clock.hour >= file.firstAlert;
        return { ...file, ...clock, changed, alerting: changed || (user.role === "doctor" && file.danger !== null) };
      }),
    [live.files, now, user.role],
  );

  const alerts = files.reduce((sum, file) => sum + Number(file.changed) + Number(user.role === "doctor" && file.danger !== null), 0);
  const before = useRef(alerts);
  useEffect(() => {
    if (user.role === "doctor" && alerts > before.current) chime();
    before.current = alerts;
  }, [alerts, user.role]);

  const moving = files.some((file) => file.running);
  useEffect(() => {
    if (!moving) return;
    const timer = setInterval(() => setNow((time) => Math.max(time, Date.now() + skew.current)), HOUR_MS / 2);
    return () => clearInterval(timer);
  }, [moving]);

  const watch = useCallback(
    (id: string | null) => {
      watched.current = id;
      setLive((current) => ({ ...current, messages: undefined }));
      if (id) refresh();
    },
    [refresh],
  );

  return (
    <Context value={{ user, files, box: live.box, now, messages: live.messages ?? null, refresh, watch }}>
      {children}
      {offline && (
        <p role="status" className="fixed inset-x-0 top-0 z-50 bg-ink p-2 text-center font-medium text-paper">
          {t.errors.offline}
        </p>
      )}
    </Context>
  );
}

export function useLive() {
  const value = useContext(Context);
  if (!value) throw new Error("useLive needs LiveProvider");
  return value;
}
