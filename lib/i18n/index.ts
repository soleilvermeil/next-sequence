import type { TFunction } from "i18next";
import type { NamedActivityType } from "@/lib/activity-types";
import { ACTIVITY_TYPE_I18N_KEYS } from "@/lib/activity-types";
import type { ColumnDef, ConfigId, FieldKey } from "@/lib/types";
import { getColumn } from "@/lib/columns";
import { listConfigs } from "@/lib/configs";
import i18n, { getActiveLocale, tFor } from "./i18n";
import type { AppLocale } from "./locale";

export function activityTypeLabel(
  type: NamedActivityType | "",
  locale: AppLocale = getActiveLocale(),
): string {
  if (!type) return "";
  const key = ACTIVITY_TYPE_I18N_KEYS[type];
  return tFor(locale)(`activityTypes.${key}`);
}

export function localizeColumn(
  key: FieldKey,
  locale: AppLocale = getActiveLocale(),
): ColumnDef {
  const base = getColumn(key);
  const t = tFor(locale);
  return {
    ...base,
    label: t(`columns.${key}.label`),
    exportLabel: t(`columns.${key}.exportLabel`),
  };
}

export function localizeColumns(
  keys: FieldKey[],
  locale: AppLocale = getActiveLocale(),
): ColumnDef[] {
  return keys.map((key) => localizeColumn(key, locale));
}

export function configLabel(
  id: ConfigId,
  locale: AppLocale = getActiveLocale(),
): string {
  return tFor(locale)(`configs.${id}.label`, {
    defaultValue: id,
  });
}

export function configDescription(
  id: ConfigId,
  locale: AppLocale = getActiveLocale(),
): string {
  return tFor(locale)(`configs.${id}.description`, {
    defaultValue: "",
  });
}

export function listLocalizedConfigs(locale: AppLocale = getActiveLocale()) {
  return listConfigs().map((c) => ({
    ...c,
    label: configLabel(c.id, locale),
    description: configDescription(c.id, locale),
  }));
}

export function translateColumnLabel(
  key: FieldKey,
  t: TFunction,
  withDurationUnit = false,
): string {
  if (withDurationUnit && key === "duration") {
    return t("columns.duration.headerWithUnit");
  }
  return t(`columns.${key}.label`);
}

export { i18n, getActiveLocale, tFor };
export type { AppLocale };
