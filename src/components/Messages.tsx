"use client";

// Messages between the patient and the care team (stored in this browser only).
import { useState } from "react";
import type { Message } from "@/lib/session";
import { BUTTON, Card } from "./Card";

type Props = { me: Message["from"]; messages: Message[]; onSend: (text: string) => void; suggestion?: string };

const NAMES = { doctor: "Médecin", patient: "Patient" };

export function Messages({ me, messages, onSend, suggestion = "" }: Props) {
  const [text, setText] = useState("");

  function send(event: React.FormEvent) {
    event.preventDefault();
    onSend(text || suggestion);
    setText("");
  }

  return (
    <Card>
      <h2 className="font-semibold">Messages</h2>
      <p className="text-xs text-stone-600 dark:text-stone-400">Démonstration : les messages restent dans ce navigateur.</p>
      <ul className="mt-3 max-h-56 space-y-2 overflow-y-auto" aria-live="polite">
        {messages.length === 0 && <li className="text-sm text-stone-500">Aucun message pour le moment.</li>}
        {messages.map((message, i) => (
          <li
            key={i}
            className={`w-fit max-w-[85%] rounded-2xl px-4 py-2 text-sm ${
              message.from === me ? "ml-auto bg-orange-700 text-white" : "bg-stone-200 dark:bg-white/10"
            }`}
          >
            <span className="block text-xs opacity-75">
              {NAMES[message.from]}, à {message.hour} h
            </span>
            {message.text}
          </li>
        ))}
      </ul>
      <form onSubmit={send} className="mt-3 flex gap-2">
        <input
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder={suggestion || "Écrire un message"}
          aria-label="Votre message"
          maxLength={500}
          className="min-w-0 flex-1 rounded-full border border-stone-300 bg-white px-4 py-2 outline-none focus:border-amber-500 dark:border-white/15 dark:bg-white/5"
        />
        <button className={BUTTON}>Envoyer</button>
      </form>
    </Card>
  );
}
