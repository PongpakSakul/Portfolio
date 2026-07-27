import type { Locale } from './config';
import type { Dictionary } from './dictionaries/th';

// dynamic import: แต่ละภาษาเป็น chunk แยก ไม่โหลดทั้งคู่พร้อมกัน
const dictionaries: Record<Locale, () => Promise<Dictionary>> = {
  th: () => import('./dictionaries/th').then((module) => module.default),
  en: () => import('./dictionaries/en').then((module) => module.default),
};

export const getDictionary = (locale: Locale): Promise<Dictionary> => dictionaries[locale]();

export type { Dictionary };
