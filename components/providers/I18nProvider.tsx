"use client";

import { useEffect, type ReactNode } from "react";
import { I18nextProvider, useTranslation } from "react-i18next";
import i18n from "@/lib/i18n/i18n";
import {
  detectInitialLocale,
  isAppLocale,
  persistLocale,
  type AppLocale,
} from "@/lib/i18n/locale";

export function I18nProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    const preferred = detectInitialLocale();
    if (preferred !== (i18n.resolvedLanguage ?? i18n.language)) {
      void i18n.changeLanguage(preferred);
    }

    const syncLang = (lng: string) => {
      const locale: AppLocale = isAppLocale(lng) ? lng : "en";
      document.documentElement.lang = locale;
      persistLocale(locale);
    };
    syncLang(i18n.resolvedLanguage ?? i18n.language);
    i18n.on("languageChanged", syncLang);
    return () => {
      i18n.off("languageChanged", syncLang);
    };
  }, []);

  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>;
}

export function useLocale() {
  const { i18n: instance, t } = useTranslation();
  const locale: AppLocale = isAppLocale(instance.language)
    ? instance.language
    : isAppLocale(instance.resolvedLanguage ?? "")
      ? (instance.resolvedLanguage as AppLocale)
      : "en";

  const setLocale = (next: AppLocale) => {
    void instance.changeLanguage(next);
  };

  return { locale, setLocale, t, i18n: instance };
}
