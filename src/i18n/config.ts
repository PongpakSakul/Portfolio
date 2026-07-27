export const LOCALES = ['th', 'en'] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'th';

export const LOCALE_COOKIE = 'NEXT_LOCALE';

/** label ของปุ่มสลับภาษา — ชื่อภาษาไม่ต้องแปล */
export const LOCALE_LABEL: Record<Locale, string> = {
  th: 'TH',
  en: 'EN',
};

export const LOCALE_HTML_LANG: Record<Locale, string> = {
  th: 'th-TH',
  en: 'en-US',
};

export const LOCALE_OG: Record<Locale, string> = {
  th: 'th_TH',
  en: 'en_US',
};

export const isLocale = (value: string): value is Locale =>
  LOCALES.includes(value as Locale);
