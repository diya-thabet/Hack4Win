"use client";

// Messages between the patient and the care team (stored in this browser only).
import { useState } from "react";
import type { Message } from "@/lib/session";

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
    <section>
      <h2 className="text-2xl font-bold">Messages</h2>
      <ul className="mt-3 max-h-72 space-y-2 overflow-y-auto" aria-live="polite">
        {messages.length === 0 && (
          <li className="text-ink-soft">{me === "doctor" ? "Le patient n'a rien signalé." : "Écrivez à votre équipe, elle vous répondra ici."}</li>
        )}
        {messages.map((message, i) => (
          <li
            key={i}
            className={`w-fit max-w-[85%] px-4 py-2 ${
              message.from === me ? "ml-auto rounded-[16px_16px_4px_16px] bg-calm text-paper" : "rounded-[16px_16px_16px_4px] bg-calm-soft"
            }`}
          >
            <span className="block text-sm opacity-80">
              {NAMES[message.from]}, à {message.hour} h
            </span>
            {message.text}
          </li>
        ))}
      </ul>
      <form onSubmit={send} className="mt-4 flex gap-2">
        <input
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder={suggestion || "Votre message"}
          aria-label="Votre message"
          maxLength={500}
          className="field"
        />
        <button className="btn btn-main">Envoyer</button>
      </form>
    </section>
  );
}
