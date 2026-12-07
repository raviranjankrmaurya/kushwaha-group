import type { Locale } from "@kushwaha/types";
import { en, type Dictionary } from "./dictionaries/en";
import { hi } from "./dictionaries/hi";
import { bho } from "./dictionaries/bho";

export const LOCALES: readonly Locale[] = ["en", "hi", "bho"] as const;
export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_COOKIE = "kg_locale";

const dictionaries: Record<Locale, Dictionary> = { en, hi, bho };

export function isLocale(value: string | undefined | null): value is Locale {
  return value === "en" || value === "hi" || value === "bho";
}

/** Narrow an arbitrary path segment to a supported locale, defaulting to English. */
export function toLocale(value: string | undefined | null): Locale {
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale] ?? en;
}

/** Replace `{token}` placeholders. Unknown tokens are left untouched. */
export function interpolate(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}

export function localeLabel(locale: Locale): string {
  return getDictionary(locale).meta.label;
}

export { en, hi, bho };
export type { Dictionary };
export type { Locale } from "@kushwaha/types";
