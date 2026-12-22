// Where an invitation leads. A demo code opens the fictional patient's screen;
// a real one goes with the patient to the sign-up form.
import { connection } from "next/server";
import { AuthForm } from "@/components/public/AuthForm";
import { Epicure } from "@/components/shared/Epicure";
import { fill, getDict } from "@/i18n";
import { openDemoLink } from "@/server/auth-actions";
import { getDb } from "@/server/db";
import { sandboxNameForCode } from "@/server/patients";

export const instant = false;

export default async function Join({ params }: PageProps<"/[lang]/join/[code]">) {
  await connection();
  const { lang, code: raw } = await params;
  const code = decodeURIComponent(raw).slice(0, 40);
  const { auth } = getDict(lang);
  const name = await sandboxNameForCode(await getDb(), code);
  if (!name) return <AuthForm mode="signup" code={code} />;
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-5 px-5 py-10 text-center">
      <Epicure pulse={62} className="w-44" />
      <h1 className="page-title">{fill(auth.demoTitle, { name })}</h1>
      <p className="text-lg text-ink-soft">{auth.demoText}</p>
      <form action={openDemoLink}>
        <input type="hidden" name="lang" value={lang} />
        <input type="hidden" name="code" value={code} />
        <button className="btn btn-main text-lg">{auth.demoButton}</button>
      </form>
    </main>
  );
}
