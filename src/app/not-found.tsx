import Link from "next/link";
import { Epicure } from "@/components/Epicure";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-5 p-6 text-center">
      <Epicure calm={false} className="w-32" />
      <h1 className="text-3xl font-bold">Cette page n&apos;existe pas</h1>
      <Link href="/" className="btn btn-main">
        Aller à l&apos;accueil
      </Link>
    </main>
  );
}
