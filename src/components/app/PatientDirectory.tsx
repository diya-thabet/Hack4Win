"use client";

import Link from "next/link";
import { useState } from "react";
import { useWords } from "@/i18n/client";
import { plain } from "@/lib/emergency";
import { sortByRisk } from "@/lib/roster";
import { useLive } from "./Live";
import { PatientRow } from "./PatientRow";

export function PatientDirectory() {
  const { t, to } = useWords();
  const { files } = useLive();
  const [search, setSearch] = useState("");
  const shown = sortByRisk(files).filter((file) => plain(`${file.name} ${file.city}`).includes(plain(search.trim())));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="page-title">{t.nav.patients}</h1>
        <div className="flex flex-wrap gap-2">
          <Link href={to("/doctor/box")} className="btn btn-quiet">
            {t.box.title}
          </Link>
          <Link href={to("/doctor/patients/new")} className="btn btn-main">
            {t.doctor.add}
          </Link>
        </div>
      </div>
      <input
        type="search"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder={t.doctor.searchPatient}
        aria-label={t.doctor.searchPatient}
        className="field mt-6 max-w-xl"
      />
      <ul className="mt-6 divide-y divide-line border-y border-line" aria-live="polite">
        {shown.map((file) => (
          <li key={file.id} className="py-1">
            <PatientRow file={file} />
          </li>
        ))}
        {shown.length === 0 && <li className="py-8 text-lg">{files.length === 0 ? t.doctor.emptyText : t.doctor.noResult}</li>}
      </ul>
    </div>
  );
}
