"use client";

// One message, shown three ways: symbol, colour and words.
import { motion } from "motion/react";

export function StatusBanner({ alert, title, detail }: { alert: boolean; title: string; detail: string }) {
  return (
    <motion.section
      key={String(alert)}
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      role={alert ? "alert" : "status"}
      className={`rounded-2xl border-2 p-5 ${
        alert ? "border-amber-500 bg-amber-100 dark:bg-amber-500/15" : "border-lime-600/50 bg-lime-50 dark:bg-lime-500/10"
      }`}
    >
      <p className="text-2xl font-bold sm:text-3xl">
        <span aria-hidden>{alert ? "⚠ " : "✓ "}</span>
        {title}
      </p>
      <p className="mt-1 text-stone-700 dark:text-stone-300">{detail}</p>
    </motion.section>
  );
}
