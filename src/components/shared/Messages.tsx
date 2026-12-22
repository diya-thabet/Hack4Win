"use client";

// One conversation between a patient and their doctor.
import { useEffect, useRef, useState } from "react";
import { useWords } from "@/i18n/client";
import { formatTime } from "@/i18n/format";
import { isEmergency } from "@/lib/emergency";
import { SKILLS, skillsIn, waitingEmotion } from "@/lib/empathy";
import { send } from "@/server/file-actions";
import type { Message } from "@/server/patients";
import { useLive, type FileNow } from "../app/Live";
import { EmergencyNotice } from "./Emergency";
import { Hint } from "./Hint";

function Conversation({ messages }: { messages: Message[] }) {
  const { t, lang } = useWords();
  const { user } = useLive();
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (list.current) list.current.scrollTop = list.current.scrollHeight;
  }, [messages.length]);

  if (messages.length === 0)
    return <p className="py-6 text-lg text-ink-soft">{user.role === "doctor" ? t.messages.emptyDoctor : t.messages.emptyPatient}</p>;
  return (
    <ul ref={list} className="max-h-[55dvh] space-y-3 overflow-y-auto py-4" aria-live="polite">
      {messages.map((message) => (
        <li key={message.id} className={`bubble ${message.from === user.role ? "bubble-mine" : "bubble-theirs"}`}>
          <span className="block text-sm opacity-80">
            {t.messages[message.from]} <time dateTime={message.at}>{formatTime(message.at, lang)}</time>
          </span>
          {message.text}
        </li>
      ))}
    </ul>
  );
}

/** NURSE: five ways to answer an emotion. They light up as the doctor writes. */
function EmpathyHelp({ messages, text, onAdd }: { messages: Message[]; text: string; onAdd: (phrase: string) => void }) {
  const { t, fill } = useWords();
  const waiting = waitingEmotion(messages);
  if (!waiting) return null;
  const used = skillsIn(text);
  return (
    <div className="mb-3 rounded-[14px] bg-calm-soft p-4">
      <p className="font-medium">{fill(t.listen.felt, { emotion: t.listen.emotions[waiting.emotion] })} <Hint id="answers" /></p>
      <div className="mt-2 flex flex-wrap gap-2">
        {SKILLS.map((skill) => (
          <button key={skill} type="button" onClick={() => onAdd(t.listen.phrases[skill])} title={t.listen.phrases[skill]} aria-pressed={used.includes(skill)} className="btn bg-sheet aria-pressed:bg-calm aria-pressed:text-paper">
            {t.listen.skills[skill]}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Messages({ file, suggestion = "" }: { file: FileNow; suggestion?: string }) {
  const { t } = useWords();
  const { user, messages, watch, refresh } = useLive();
  const [text, setText] = useState("");
  const [failed, setFailed] = useState(false);
  const [danger, setDanger] = useState("");
  const { id } = file;

  useEffect(() => {
    watch(id);
    return () => watch(null);
  }, [id, watch]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const message = text.trim() || suggestion;
    if (!message) return;
    setDanger(user.role === "patient" && isEmergency(message) ? message : "");
    const ok = await send(id, message).catch(() => false);
    setFailed(!ok);
    if (ok) setText("");
    await refresh();
  }

  return (
    <section className="max-w-3xl">
      {messages ? <Conversation messages={messages} /> : <p className="py-6 text-ink-soft">{t.common.loading}…</p>}
      {user.role === "doctor" && messages && <EmpathyHelp messages={messages} text={text} onAdd={(phrase) => setText((now) => (now.includes(phrase) ? now : `${now} ${phrase}`.trim()).slice(0, 500))} />}
      <form onSubmit={submit} className="flex gap-2">
        <input
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder={suggestion || t.messages.placeholder}
          aria-label={t.messages.placeholder}
          maxLength={500}
          className="field"
        />
        <button className="btn btn-main">{t.common.send}</button>
      </form>
      {danger && <EmergencyNotice text={danger} told={file.danger !== null} />}
      {failed && <p role="alert" className="mt-2 text-alert">{t.errors.unavailable}</p>}
      <p className="mt-3 text-sm text-ink-soft">{t.messages.notUrgent}</p>
    </section>
  );
}
