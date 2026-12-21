// What the doctor and patient screens share. Pure functions: easy to test.
import type { ProfileInput } from "./profile";

export type Message = { from: "doctor" | "patient"; patientId: string; text: string; hour: number };

export type Session = {
  hour: number;
  running: boolean;
  messages: Message[];
  profiles: Record<string, ProfileInput>;
};

export const INITIAL: Session = { hour: 0, running: false, messages: [], profiles: {} };

export type Action =
  | { type: "toggle" }
  | { type: "advance"; last: number; pauseAt: number }
  | { type: "seek"; hour: number }
  | { type: "restart" }
  | { type: "send"; message: Omit<Message, "hour"> }
  | { type: "saveProfile"; id: string; profile: ProfileInput };

const KEPT_MESSAGES = 50;

export function reduce(state: Session, action: Action): Session {
  switch (action.type) {
    case "toggle":
      return { ...state, running: !state.running };
    case "advance": {
      const hour = Math.min(state.hour + 1, action.last);
      const stop = hour === action.pauseAt || hour === action.last;
      return { ...state, hour, running: state.running && !stop };
    }
    case "seek":
      return { ...state, hour: action.hour, running: false };
    case "restart":
      return { ...state, hour: 0, running: false, messages: [] };
    case "send": {
      const text = action.message.text.trim().slice(0, 500);
      if (!text) return state;
      const message = { ...action.message, text, hour: state.hour };
      return { ...state, messages: [...state.messages, message].slice(-KEPT_MESSAGES) };
    }
    case "saveProfile":
      return { ...state, profiles: { ...state.profiles, [action.id]: action.profile } };
  }
}

/** Reads a saved session; anything unexpected gives a fresh one. */
export function parseSession(raw: string | null): Session {
  if (!raw) return INITIAL;
  try {
    const data = JSON.parse(raw);
    const valid = Number.isInteger(data?.hour) && data.hour >= 0 && Array.isArray(data.messages);
    return valid ? { ...INITIAL, ...data, running: false } : INITIAL;
  } catch {
    return INITIAL;
  }
}
