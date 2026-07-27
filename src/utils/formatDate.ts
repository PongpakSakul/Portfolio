import type { Locale } from '@/i18n/config';

const INTL_LOCALE: Record<Locale, string> = {
  th: 'th-TH',
  en: 'en-US',
};

/** '2024-03' → Date (UTC) — ใช้ UTC เพื่อให้ผลลัพธ์ตรงกันทั้งฝั่ง server และ client */
const parseYearMonth = (value: string): Date | null => {
  const [year, month] = value.split('-').map(Number);
  if (!year || !month) return null;
  return new Date(Date.UTC(year, month - 1, 1));
};

/** '2024-03' → 'มี.ค. 2567' (th) / 'Mar 2024' (en) */
export const formatMonthYear = (value: string, locale: Locale): string => {
  const date = parseYearMonth(value);
  if (!date) return value;

  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
};

/** ช่วงเวลา: 'มี.ค. 2565 – ธ.ค. 2566' หรือ 'ม.ค. 2567 – ปัจจุบัน' */
export const formatDateRange = (
  startDate: string,
  endDate: string | null,
  locale: Locale,
  presentLabel: string,
): string => {
  const start = formatMonthYear(startDate, locale);
  const end = endDate ? formatMonthYear(endDate, locale) : presentLabel;
  return `${start} – ${end}`;
};
