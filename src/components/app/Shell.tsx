"use client";

// The frame of a logged-in space: a film on the side (a bar at the bottom on
// phones). Its Epicurus laughs only if every patient is as usual.
import { BookOpen, CircleHelp, CircleUserRound, House, MessageCircle, Activity, Sparkles, Users, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useWords } from "@/i18n/client";
import { APP_NAME } from "@/i18n/langs";
import type { Role } from "@/server/accounts";
import { Epicure } from "../shared/Epicure";
import { LanguagePicker } from "../shared/LanguagePicker";
import { ThemeToggle } from "../shared/ThemeToggle";
import { useLive } from "./Live";
import { SoundToggle } from "./SoundToggle";

type Item = { path: string; label: "overview" | "patients" | "measures" | "messages" | "assistant" | "glossary" | "account"; Icon: LucideIcon };

const SHARED: Item[] = [
  { path: "/messages", label: "messages", Icon: MessageCircle },
  { path: "/assistant", label: "assistant", Icon: Sparkles },
  { path: "/glossary", label: "glossary", Icon: BookOpen },
  { path: "/account", label: "account", Icon: CircleUserRound },
];
const ITEMS: Record<Role, Item[]> = {
  doctor: [{ path: "", label: "overview", Icon: House }, { path: "/patients", label: "patients", Icon: Users }, ...SHARED],
  patient: [{ path: "", label: "overview", Icon: House }, { path: "/measures", label: "measures", Icon: Activity }, ...SHARED],
};

export function Shell({ children }: { children: React.ReactNode }) {
  const { t, to } = useWords();
  const { user, files } = useLive();
  const here = usePathname();
  const unread = files.reduce((sum, file) => sum + file.unread, 0);
  const calm = files.every((file) => !file.alerting);

  return (
    <div className="flex min-h-dvh flex-col lg:flex-row">
      <aside className="film sticky top-0 z-30 flex shrink-0 items-center justify-between px-4 py-2 lg:h-dvh lg:w-64 lg:flex-col lg:items-stretch lg:justify-start lg:px-4 lg:py-6">
        <Link href={to(`/${user.role}`)} className="flex items-center gap-3 lg:px-2">
          <Epicure calm={calm} className="size-10 lg:size-12" />
          <span className="carved leading-tight text-lg font-bold lg:text-xl">{APP_NAME}</span>
        </Link>
        <nav aria-label={t.nav.menu} className="tab-bar">
          {ITEMS[user.role].map(({ path, label, Icon }) => {
            const href = to(`/${user.role}${path}`);
            const active = path === "" ? here === href : here.startsWith(href);
            return (
              <Link key={path} href={href} aria-current={active ? "page" : undefined} className="tab">
                <span className="relative">
                  <Icon className="size-6 lg:size-5" aria-hidden />
                  {label === "messages" && unread > 0 && <span className="absolute -end-1 -top-1 size-2.5 rounded-full bg-ink lg:hidden" />}
                </span>
                <span className="max-lg:sr-only">{t.nav[label]}</span>
                {label === "messages" && unread > 0 && (
                  <span className="ms-auto rounded-full bg-ink px-2 text-sm font-bold text-paper max-lg:sr-only">{unread}</span>
                )}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center lg:mt-auto lg:justify-between">
          <LanguagePicker />
          <span className="flex">
            <a href={to("/guide")} target="_blank" rel="noreferrer" aria-label={t.nav.guide} title={t.nav.guide} className="rounded-[10px] p-2.5 text-ink-soft hover:text-ink">
              <CircleHelp className="size-5" aria-hidden />
            </a>
            {user.role === "doctor" && <SoundToggle />}
            <ThemeToggle />
          </span>
        </div>
      </aside>
      <main className="mx-auto w-full max-w-[1240px] min-w-0 flex-1 px-4 pt-6 pb-28 sm:px-8 lg:pt-10 lg:pb-10">{children}</main>
    </div>
  );
}
