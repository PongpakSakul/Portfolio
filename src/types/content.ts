import type { Locale } from '@/i18n/config';

/** ค่าที่ต้องแปล — Record<Locale, T> บังคับให้กรอกครบทุกภาษา */
export type Localized<T = string> = Record<Locale, T>;

export interface ImageAsset {
  src: string;
  alt: Localized;
  width: number;
  height: number;
}

export type SocialId = 'github' | 'linkedin' | 'email';

export interface SocialLink {
  id: SocialId;
  label: string;
  href: string;
}

export const STAT_KEYS = ['experience', 'projects', 'technologies', 'commitment'] as const;

export type StatKey = (typeof STAT_KEYS)[number];

export interface Profile {
  name: Localized;
  role: Localized;
  bio: Localized<string[]>;
  location: Localized;
  email: string;
  isAvailableForWork: boolean;
  /** ค่าที่โชว์ในการ์ดสถิติ — label มาจาก dictionary */
  stats: Record<StatKey, string>;
  socials: SocialLink[];
}

export interface Project {
  /** unique + stable — ใช้เป็น React key และถ้าทำหน้า detail ในอนาคตจะเป็น URL */
  slug: string;
  title: string;
  summary: Localized;
  role: Localized;
  tech: string[];
  year: number;
  featured: boolean;
  /** ยังไม่มีรูปก็ได้ — การ์ดจะ fallback เป็น gradient */
  cover?: ImageAsset;
  links?: {
    demo?: string;
    repo?: string;
  };
}

export interface ExperienceItem {
  id: string;
  company: string;
  position: Localized;
  /** 'YYYY-MM' เท่านั้น — string ปลอดภัยกว่า Date เวลาส่งข้าม server/client */
  startDate: string;
  /** null = ปัจจุบัน */
  endDate: string | null;
  summary: Localized<string[]>;
  tech: string[];
}

export interface SkillGroup {
  id: string;
  label: Localized;
  items: string[];
}
