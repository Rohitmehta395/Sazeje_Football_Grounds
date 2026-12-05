"use client";

import * as React from "react";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, RotateCcw } from "lucide-react";
import { useTranslation } from "@/lib/i18n/LanguageContext";

export default function GroundsStatsError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t, lang } = useTranslation();

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full bg-surface border border-border rounded-2xl p-8 text-center shadow-card space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-accent-soft text-accent flex items-center justify-center mx-auto">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h2 className="font-bebas text-3xl text-text tracking-wide m-0">
          {lang === "en" ? "Could not load statistics" : "Kon statistieken niet laden"}
        </h2>
        <p className="font-inter text-sm text-text-muted m-0">
          {lang === "en"
            ? "An unexpected error occurred while loading the grounds leaderboard."
            : "Er is een onverwachte fout opgetreden bij het laden van de ranglijst."}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-azg text-white text-xs font-semibold hover:bg-azg-hover transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{lang === "en" ? "Try again" : "Opnieuw proberen"}</span>
          </button>
          <Link
            href="/grounds"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-surface-2 border border-border text-text text-xs font-semibold hover:border-azg/40 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{t.stats.backToGrounds}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
