"use client";

import { Select } from "@/components/atoms/Select";
import { Label } from "@/components/atoms/Label";
import { useLocale } from "@/components/providers/I18nProvider";
import {
  LOCALE_LABELS,
  SUPPORTED_LOCALES,
  type AppLocale,
} from "@/lib/i18n/locale";

export function LanguageSwitch({ compact = false }: { compact?: boolean }) {
  const { locale, setLocale, t } = useLocale();

  return (
    <div className={compact ? "flex flex-col gap-1" : "flex w-full flex-col gap-1 sm:w-36"}>
      {!compact && <Label htmlFor="app-locale">{t("language.label")}</Label>}
      <Select
        id="app-locale"
        aria-label={t("language.label")}
        value={locale}
        onChange={(e) => setLocale(e.target.value as AppLocale)}
        options={SUPPORTED_LOCALES.map((code) => ({
          value: code,
          label: LOCALE_LABELS[code],
        }))}
        className="border-slate-200 bg-white px-2.5 py-2"
      />
    </div>
  );
}
