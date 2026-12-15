"use client";

import { useLanguage } from "@/components/site/LanguageProvider";
import { languageLabels } from "@/lib/i18n";

export function LanguageToggle() {
  const { language, toggleLanguage } = useLanguage();
  return (
    <button
      type="button"
      onClick={toggleLanguage}
      className="inline-flex h-9 items-center rounded-full border border-line px-3 font-mono text-[9px] tracking-[0.12em] text-muted uppercase transition-colors hover:border-acid hover:text-acid"
      aria-label={language === "en" ? "Switch to Amharic" : "Switch to English"}
    >
      {language === "en" ? "EN" : languageLabels.am}
    </button>
  );
}
