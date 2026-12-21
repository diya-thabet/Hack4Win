// Home: understand the idea by moving one slider, then choose who you are.
import Link from "next/link";
import { SamePulse } from "@/components/SamePulse";

const ROLES = [
  { href: "/medecin", title: "Je suis médecin", text: "Suivre trois patients et comprendre une alerte." },
  { href: "/patient", title: "Je suis patient", text: "Voir mes mesures et écrire à mon équipe." },
  { href: "/formation", title: "Je suis étudiant", text: "Repérer le problème avant le jumeau." },
];

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-[1400px] flex-1 flex-col justify-between gap-10 px-5 pt-4 pb-6 sm:px-8 lg:pt-6">
      <SamePulse />
      <div>
        <ul className="film grid overflow-hidden rounded-[20px] md:grid-cols-3">
          {ROLES.map((role) => (
            <li key={role.href} className="border-line not-last:border-b md:not-last:border-r md:not-last:border-b-0">
              <Link href={role.href} className="block h-full px-7 py-7 transition-colors hover:bg-calm-soft focus-visible:bg-calm-soft">
                <span className="carved block text-2xl font-bold">{role.title}</span>
                <span className="mt-1 block text-ink-soft">{role.text}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-sm text-ink-soft">
          Prototype étudiant. Patients fictifs, données simulées : ce n&apos;est pas un dispositif médical. L&apos;exemple
          ci-dessus n&apos;utilise qu&apos;une mesure ; le vrai jumeau en compare cinq.
        </p>
      </div>
    </main>
  );
}
