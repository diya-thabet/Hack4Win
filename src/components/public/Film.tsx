"use client";

// The opening: the visitor lends their pulse, and the film is played on it.
import { ArrowDown, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useWords } from "@/i18n/client";
import { chime, thump } from "@/lib/sound";
import { tapPulse } from "@/lib/tap";
import { SoundToggle } from "../app/SoundToggle";
import type { Film as Scene } from "./film-scene";

type Phase = "opening" | "playing" | "end";
const ALARM = 5; // the sentence during which the twin turns red
const NEEDED = 5;

const wasSeen = () => {
  try {
    return sessionStorage.film === "seen";
  } catch {
    return false;
  }
};

function Caption({ shot, pulse, own }: { shot: number; pulse: number; own: boolean }) {
  const { t, fill } = useWords();
  if (shot < 0 || shot >= t.film.shots.length) return null;
  const text = shot === 0 ? fill(own ? t.film.yours : t.film.shots[0], { n: pulse }) : t.film.shots[shot];
  return (
    <p key={shot} aria-live="polite" className={`film-words film-line max-w-[17ch] ${shot === ALARM ? "text-alert" : ""}`}>
      {text}
    </p>
  );
}

/** Two fingers on the wrist, one touch per beat. */
function Opening({ taps, pulse, onTap, onPlay, onSkip }: { taps: number; pulse: number | null; onTap: (at: number) => void; onPlay: () => void; onSkip: () => void }) {
  const { t, fill } = useWords();
  return (
    <div className="max-w-xl">
      <h1 className="film-words">{t.film.title}</h1>
      <p className="mt-3 max-w-[44ch] text-ink-soft sm:mt-5 sm:text-lg">{t.film.how}</p>
      <div className="mt-5 flex sm:mt-8 flex-wrap items-center gap-x-6 gap-y-4">
        <button onClick={(event) => onTap(event.timeStamp)} className="film-tap" aria-describedby="film-count">
          {t.film.tap}
        </button>
        <p id="film-count" aria-live="polite" className="min-w-40">
          {pulse ? (
            <span className="carved block text-3xl font-bold tabular-nums">{fill(t.film.measured, { n: pulse })}</span>
          ) : (
            <span dir="ltr" aria-label={fill(t.film.count, { n: Math.min(taps, NEEDED), total: NEEDED })} className="flex gap-2 rtl:justify-end">
              {Array.from({ length: NEEDED }, (_, i) => <span key={i} className={`size-3 rounded-full transition-colors ${i < taps ? "bg-calm" : "bg-line"}`} />)}
            </span>
          )}
        </p>
      </div>
      <div className="mt-5 flex sm:mt-8 flex-wrap items-center gap-2">
        <button onClick={onPlay} className={`btn ${pulse ? "btn-main" : "btn-quiet"}`}>{pulse ? t.film.playMine : t.film.play}</button>
        <button onClick={onSkip} className="btn text-ink-soft hover:text-ink">{t.film.skip}</button>
      </div>
      <p className="mt-4 text-sm text-ink-soft">{t.film.note}</p>
    </div>
  );
}

/** `children`: the first action offered once the film is over. */
export function Film({ children }: { children: React.ReactNode }) {
  const { t, lang } = useWords();
  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<Scene | null>(null);
  const phaseNow = useRef<Phase>("opening");
  const taps = useRef<number[]>([]);
  const [phase, setPhase] = useState<Phase>("opening");
  const [shot, setShot] = useState(-1);
  const [count, setCount] = useState(0);
  const [pulse, setPulse] = useState<number | null>(null);
  const [drawn, setDrawn] = useState(false);

  function go(next: Phase) {
    phaseNow.current = next;
    setPhase(next);
    if (next === "end")
      try {
        sessionStorage.film = "seen";
      } catch {
        // Private browsing: the opening is simply shown again.
      }
  }

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let gone = false;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const straightToEnd = still || wasSeen();
    // Three.js is heavy: the words come first, the picture joins them.
    Promise.all([import("./film-scene"), import("../twin/body3d-scene")])
      .then(async ([{ createFilm, SHOTS }, { loadAnatomy }]) => {
        const parts = await loadAnatomy();
        if (gone) return;
        const film = await createFilm(element, parts, lang === "ar", {
          onShot: (at) => {
            setShot(at);
            if (at === ALARM && phaseNow.current === "playing") chime([520, 390]);
            if (at === SHOTS.length - 1 && phaseNow.current === "playing") go("end");
          },
          onBeat: () => phaseNow.current === "playing" && thump(),
        });
        if (gone) return film.dispose();
        scene.current = film;
        if (phaseNow.current === "playing") film.play();
        if (phaseNow.current === "end") film.toEnd();
        setDrawn(true);
      })
      // Old device or no 3D: the words tell the story alone.
      .catch((error) => {
        console.warn("The film cannot be drawn here:", error);
        if (!gone && phaseNow.current === "playing") go("end");
      });
    if (straightToEnd) queueMicrotask(() => !gone && go("end"));
    return () => {
      gone = true;
      scene.current?.dispose();
      scene.current = null;
    };
  }, [lang]);

  function tap(at: number) {
    taps.current = tapPulse.add(taps.current, at);
    const found = tapPulse.read(taps.current);
    setCount(taps.current.length);
    setPulse(found);
    if (found) scene.current?.setPulse(found);
    scene.current?.kick();
    thump();
  }

  function play() {
    go("playing");
    window.scrollTo({ top: 0 });
    thump(); // this click allows the sound
    scene.current?.play();
  }

  function skip() {
    go("end");
    scene.current?.toEnd();
  }

  function again() {
    taps.current = [];
    setCount(0);
    setPulse(null);
    go("opening");
    scene.current?.setPulse(62);
    scene.current?.toStart();
  }

  return (
    <section data-film={phase} className="film relative isolate flex h-[100dvh] min-h-[38rem] overflow-hidden" aria-label={t.film.about}>
      <div ref={host} role="img" aria-label={t.film.picture} className={`absolute inset-0 -z-20 transition-opacity duration-1000 ${drawn ? "" : "opacity-0"}`} />
      <div aria-hidden className="film-shade absolute inset-0 -z-10" />
      <div aria-hidden className="film-bar top-0" />
      <div aria-hidden className="film-bar bottom-0" />

      <div className={`mx-auto flex w-full max-w-[1400px] flex-col justify-end px-5 pt-28 sm:px-8 ${phase === "playing" ? "pb-[14vh]" : "pb-14"} lg:justify-center lg:pb-10`}>
        {phase === "opening" && <Opening taps={count} pulse={pulse} onTap={tap} onPlay={play} onSkip={skip} />}
        {phase === "playing" && <Caption shot={shot} pulse={pulse ?? 62} own={pulse !== null} />}
        {phase === "end" && (
          <div className="film-line max-w-xl">
            <h1 className="film-words">{t.film.endTitle}</h1>
            <p className="mt-3 max-w-[46ch] text-ink-soft sm:mt-5 sm:text-lg">{t.film.endText}</p>
            <div className="mt-5 flex sm:mt-8 flex-wrap items-center gap-2">
              {children}
              <a href="#idea" className="btn btn-quiet flex items-center gap-2">
                {t.film.next} <ArrowDown className="size-5" aria-hidden />
              </a>
              <button onClick={again} className="btn flex items-center gap-2 text-ink-soft hover:text-ink">
                <RotateCcw className="size-5" aria-hidden /> {t.film.again}
              </button>
            </div>
          </div>
        )}
      </div>

      {phase === "playing" && (
        <div className="absolute end-4 bottom-[1.6vh] z-20 flex items-center sm:end-8">
          <SoundToggle />
          <button onClick={skip} className="btn text-ink-soft hover:text-ink">{t.film.skip}</button>
        </div>
      )}
      <p className={`absolute bottom-3 px-5 text-xs text-ink-soft sm:px-8 ${phase === "playing" ? "hidden" : ""}`}>{t.twin.credit}</p>
    </section>
  );
}
