"use client";

// Keeps the session in the browser, so two windows on one laptop stay in step.
import { useCallback, useSyncExternalStore } from "react";
import { INITIAL, parseSession, reduce, type Action, type Session } from "./session";

const KEY = "epicurus-session";
const listeners = new Set<() => void>();
let current: Session | null = null;

function read(): Session {
  if (current) return current;
  try {
    current = parseSession(localStorage.getItem(KEY));
  } catch {
    current = INITIAL;
  }
  return current;
}

function write(next: Session) {
  current = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Private browsing: the screens still work, they just don't share.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Another window wrote: take its values, but only this window decides
  // whether its own clock runs (otherwise a patient message would pause it).
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY || !event.newValue) return;
    current = { ...parseSession(event.newValue), running: current?.running ?? false };
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useSession() {
  const session = useSyncExternalStore(subscribe, read, () => INITIAL);
  const dispatch = useCallback((action: Action) => write(reduce(read(), action)), []);
  return [session, dispatch] as const;
}
