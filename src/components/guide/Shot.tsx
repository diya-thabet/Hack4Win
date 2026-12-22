// A picture of the screen with numbered points, explained below it. The place
// of each number is measured by scripts/shots.mjs, so it follows the screens.
import Image from "next/image";
import { ZoomIn } from "lucide-react";
import type { Lang } from "@/i18n";
import shots from "@/lib/guide-shots.json";

type Taken = { w: number; h: number; marks: number[][] };
const ALL = shots as unknown as Record<string, Partial<Record<Lang, Taken>>>;

function Picture({ src, alt, shot }: { src: string; alt: string; shot: Taken }) {
  return (
    <span dir="ltr" className="relative block">
      <Image src={src} alt={alt} width={shot.w} height={shot.h} unoptimized className="block h-auto w-full" />
      {shot.marks.map(([x, y], i) => (
        <span key={i} aria-hidden className={`shot-mark ${shot.h > shot.w ? "shot-mark-small" : ""}`} style={{ left: `${x}%`, top: `${y}%` }}>
          {i + 1}
        </span>
      ))}
    </span>
  );
}

type Props = { id: string; lang: Lang; alt: string; marks?: string[]; words: { enlarge: string; close: string } };

export function Shot({ id, lang, alt, marks = [], words }: Props) {
  const shot = ALL[id]?.[lang];
  if (!shot) return null;
  const src = `/guide/${lang}/${id.replace("/", "-")}.webp`;
  const large = `large-${id.replace("/", "-")}`;
  const phone = shot.h > shot.w;
  return (
    <figure className={`mt-5 ${phone ? "grid items-start gap-x-10 gap-y-5 sm:grid-cols-[minmax(0,20rem)_1fr]" : ""}`}>
      <div>
        <div className="overflow-hidden rounded-[14px] border border-line">
          <Picture src={src} alt={alt} shot={shot} />
        </div>
        <button type="button" popoverTarget={large} className="mt-2 flex items-center gap-2 font-medium text-calm underline underline-offset-4">
          <ZoomIn className="size-5" aria-hidden /> {words.enlarge}
        </button>
      </div>
      {marks.length > 0 && (
        <figcaption className={phone ? "" : "mt-4"}>
          <ol className="max-w-[75ch] space-y-3">
            {marks.map((mark, i) => (
              <li key={mark} className="flex gap-3 text-lg">
                <span className="shot-number">{i + 1}</span> <span>{mark}</span>
              </li>
            ))}
          </ol>
        </figcaption>
      )}
      <div popover="auto" id={large} role="dialog" aria-label={alt} className="shot-large">
        <button type="button" popoverTarget={large} popoverTargetAction="hide" className="btn btn-main sticky start-3 top-3 z-10 m-3">
          {words.close}
        </button>
        <div style={{ width: phone ? "min(30rem, 100%)" : `max(100%, ${Math.min(shot.w, 1000)}px)` }} className="mx-auto">
          <Picture src={src} alt="" shot={shot} />
        </div>
      </div>
    </figure>
  );
}
