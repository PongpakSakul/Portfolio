import type { Locale } from '@/i18n/config';
import type { Localized, Project } from '@/types/content';

export const pick = <T,>(value: Localized<T>, locale: Locale): T => value[locale];

/** featured ก่อน แล้วปีใหม่ → เก่า */
export const sortProjects = (items: Project[]): Project[] =>
  [...items].sort((a, b) => Number(b.featured) - Number(a.featured) || b.year - a.year);

export const getFeaturedProjects = (items: Project[], limit: number): Project[] =>
  sortProjects(items)
    .filter((project) => project.featured)
    .slice(0, limit);

export const getProjectBySlug = (items: Project[], slug: string): Project | undefined =>
  items.find((project) => project.slug === slug);

/** ตัวย่อของชื่อโปรเจกต์ ใช้เป็น placeholder ตอนยังไม่มีรูป cover */
export const getProjectInitials = (title: string): string =>
  title
    .split(/[\s-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('');
