# Example: Typed Content + Localized Field

`src/content/` เป็น data ล้วน — ไม่มี JSX, ไม่มี logic, ไม่ import component

## 1. Type

```ts
// src/types/content.ts
import type { Locale } from '@/i18n/config';

/** ค่าที่ต้องแปล — Record<Locale, T> ทำให้ tsc บังคับว่าต้องมีครบทุกภาษา */
export type Localized<T = string> = Record<Locale, T>;

export interface ImageAsset {
  src: string;
  alt: Localized;
  width: number;
  height: number;
}

export interface Project {
  slug: string;                       // key + route — stable ตลอดชีวิต
  title: string;                      // ชื่อโปรเจกต์ ไม่แปล
  summary: Localized;
  description: Localized<string[]>;
  role: Localized;
  tech: string[];
  year: number;
  featured: boolean;
  cover: ImageAsset;
  links?: { demo?: string; repo?: string };
}
```

## 2. Data

```ts
// src/content/projects.ts
import type { Project } from '@/types/content';

// explicit type — ลืม field ไหน tsc พังทันที
export const projects: Project[] = [
  {
    slug: 'inventory-dashboard',
    title: 'Inventory Dashboard',
    summary: {
      th: 'ระบบจัดการสต็อกหน้าร้าน รับสินค้าและตัดสต็อกแบบเรียลไทม์',
      en: 'Store inventory system with real-time receiving and stock adjustment.',
    },
    description: {
      th: [
        'ออกแบบและพัฒนา UI ทั้งหมดด้วย React + TypeScript',
        'ลดเวลากรอกข้อมูลรับสินค้าลงประมาณ 40% ด้วยการ prefill จากใบสั่งซื้อ',
      ],
      en: [
        'Designed and built the entire UI with React + TypeScript.',
        'Cut receiving data entry time by ~40% by prefilling from purchase orders.',
      ],
    },
    role: { th: 'Frontend Developer', en: 'Frontend Developer' },
    tech: ['React', 'TypeScript', 'Redux Toolkit', 'Tailwind CSS'],
    year: 2025,
    featured: true,
    cover: {
      src: '/projects/inventory-dashboard.webp',
      alt: { th: 'หน้าจอแดชบอร์ดจัดการสต็อกสินค้า', en: 'Inventory dashboard screen' },
      width: 1280,
      height: 800,
    },
    links: { repo: 'https://github.com/example/inventory-dashboard' },
  },
  {
    slug: 'personal-portfolio',
    title: 'Personal Portfolio',
    summary: {
      th: 'เว็บพอร์ตโฟลิโอ 2 ภาษา ทำด้วย Next.js App Router',
      en: 'Bilingual portfolio site built with the Next.js App Router.',
    },
    description: {
      th: ['static ทั้งเว็บ, คะแนน Lighthouse 100 ด้าน a11y'],
      en: ['Fully static, 100 Lighthouse accessibility score.'],
    },
    role: { th: 'Designer & Developer', en: 'Designer & Developer' },
    tech: ['Next.js', 'TypeScript', 'Tailwind CSS'],
    year: 2026,
    featured: true,
    cover: {
      src: '/projects/personal-portfolio.webp',
      alt: { th: 'หน้าแรกของเว็บพอร์ตโฟลิโอ', en: 'Portfolio homepage' },
      width: 1280,
      height: 800,
    },
  },
];
```

## 3. Helper (logic อยู่ที่นี่ ไม่อยู่ในไฟล์ data)

```ts
// src/content/helpers.ts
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
```

## 4. ใช้งาน

```tsx
// features/projects/ProjectsSection.tsx (Server Component)
const featured = getFeaturedProjects(projects, 3);

{featured.map((project) => (
  <ProjectCard key={project.slug} project={project} locale={locale} labels={dict.card} />
))}
```

```tsx
// features/projects/components/ProjectCard.tsx — รับ props เท่านั้น
<h3>{project.title}</h3>
<p>{pick(project.summary, locale)}</p>
<Image
  src={project.cover.src}
  alt={pick(project.cover.alt, locale)}
  width={project.cover.width}
  height={project.cover.height}
  sizes="(max-width: 768px) 100vw, 33vw"
/>
```

## จุดที่ต้องสังเกต

| ทำ | เพราะ |
|---|---|
| `: Project[]` explicit | inference จะไม่ฟ้องเวลาลืม field |
| `slug` เป็น kebab-case ASCII | ใช้เป็น URL + React key ได้ตรงๆ |
| `year: number` ไม่ใช่ `Date` | serialize ข้าม server/client ปลอดภัย + ไม่มีปัญหา timezone |
| `alt` เป็น `Localized` | a11y ต้องแปลด้วย |
| `width`/`height` ติดมากับรูป | กัน CLS และไม่ต้องไปหาเลขที่ component |
| logic อยู่ `helpers.ts` | ไฟล์ data อ่านง่าย diff สะอาด |

## ❌ ห้าม

```ts
// ❌ ข้อความ UI มาอยู่ใน content
{ slug: 'x', viewDemoLabel: 'ดูเดโม' }        // → ไปอยู่ dictionary

// ❌ ไม่ใส่ type
export const projects = [ /* ... */ ];

// ❌ JSX / component ใน content
description: { th: [<strong>ทำ</strong>], en: [] }

// ❌ Date object
year: new Date('2025-01-01')

// ❌ ข้อมูลส่วนตัวที่ไม่ควร public (เบอร์โทร, ที่อยู่บ้าน) — ทุกอย่างในนี้ถูก build เข้า bundle
```
