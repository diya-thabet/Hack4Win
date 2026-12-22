"use client";

// The patient joins by scanning a code: no account details to exchange.
import { useMemo, useState } from "react";
import { renderSVG } from "uqr";
import { useWords } from "@/i18n/client";
import { createInvite } from "@/server/file-actions";
import { Hint } from "../shared/Hint";

function Invitation({ code }: { code: string }) {
  const { t, to } = useWords();
  const [copied, setCopied] = useState(false);
  const link = `${window.location.origin}${to(`/join/${code}`)}`;
  const image = useMemo(() => `data:image/svg+xml,${encodeURIComponent(renderSVG(link))}`, [link]);

  async function copy() {
    await navigator.clipboard.writeText(link);
    setCopied(true);
  }

  return (
    <div className="mt-5">
      {/* eslint-disable-next-line @next/next/no-img-element -- drawn here, nothing to optimise */}
      <img src={image} alt={link} className="w-full max-w-60 rounded-[14px] bg-white" />
      <p dir="ltr" className="carved mt-4 text-3xl font-bold tracking-wide rtl:text-end">{code}</p>
      <p className="mt-1 text-sm text-ink-soft">{t.file.inviteOnce}</p>
      {/* Browsers only allow copying on https or localhost. */}
      {window.isSecureContext && (
        <button onClick={copy} className="btn btn-quiet mt-3">
          {copied ? t.common.copied : t.common.copy}
        </button>
      )}
    </div>
  );
}

export function InvitePanel({ id, joined }: { id: string; joined: boolean }) {
  const { t } = useWords();
  const [code, setCode] = useState<string | null>(null);

  return (
    <section>
      <h2 className="text-2xl font-bold">{t.file.inviteTitle} <Hint id="invite" /></h2>
      {joined ? (
        <p className="mt-2">{t.file.joined}</p>
      ) : (
        <>
          <p className="mt-2 text-ink-soft">{t.file.inviteText}</p>
          {code && <Invitation key={code} code={code} />}
          <button onClick={async () => setCode(await createInvite(id))} className={`btn mt-4 ${code ? "btn-quiet" : "btn-main"}`}>
            {code ? t.file.inviteNew : t.file.inviteCreate}
          </button>
        </>
      )}
    </section>
  );
}
