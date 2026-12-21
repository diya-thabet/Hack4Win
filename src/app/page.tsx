// Home: choose who you are. Three choices only.
import Image from "next/image";
import Link from "next/link";
import { Header } from "@/components/Header";

const ROLES = [
  { href: "/medecin", icon: "🩺", title: "Médecin", text: "Suivre les patients et comprendre les alertes." },
  { href: "/patient", icon: "📱", title: "Patient", text: "Voir ses mesures et contacter l'équipe." },
  { href: "/formation", icon: "🎓", title: "Formation", text: "Étudiants : repérez le problème avant le jumeau." },
];

export default function Home() {
  return (
    <div className="flex flex-1 flex-col bg-stone-50 text-stone-900 dark:bg-stone-950 dark:text-stone-100">
      <Header />
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center gap-8 p-6 text-center">
        <Image src="/logo.svg" alt="Logo : Épicure qui rit" width={140} height={140} priority />
        <div>
          <h1 className="text-4xl font-bold sm:text-5xl">Laughing Epicurus</h1>
          <p className="mt-3 text-lg text-stone-700 dark:text-stone-300">Le jumeau numérique qui connaît votre état normal.</p>
        </div>
        <ul className="grid w-full gap-4 sm:grid-cols-3">
          {ROLES.map((role) => (
            <li key={role.href}>
              <Link
                href={role.href}
                className="block h-full rounded-2xl border border-stone-200 bg-white p-6 transition hover:-translate-y-1 hover:border-orange-700 hover:shadow-lg active:scale-95 motion-reduce:transform-none dark:border-white/10 dark:bg-white/5"
              >
                <span aria-hidden className="text-4xl">
                  {role.icon}
                </span>
                <span className="mt-2 block text-xl font-bold">{role.title}</span>
                <span className="mt-1 block text-sm text-stone-600 dark:text-stone-400">{role.text}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="text-sm text-stone-500">Prototype avec des patients fictifs et des données simulées. Ce n&apos;est pas un dispositif médical.</p>
      </main>
    </div>
  );
}
