import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { DEFAULT_LOCALE } from "./locale";
import { en, fr } from "./messages";

export const resources = {
  en: { translation: en },
  fr: { translation: fr },
} as const;

/** Always start on the default locale so SSR and the first client paint match. */
void i18n.use(initReactI18next).init({
  resources,
  lng: DEFAULT_LOCALE,
  fallbackLng: DEFAULT_LOCALE,
  interpolation: { escapeValue: false },
  returnNull: false,
});

export default i18n;

export function tFor(locale: import("./locale").AppLocale) {
  return i18n.getFixedT(locale);
}

export function getActiveLocale(): import("./locale").AppLocale {
  const lng = i18n.resolvedLanguage ?? i18n.language;
  if (lng === "fr") return "fr";
  return "en";
}
