# 06. Content Model

> เว็บนี้เป็น **content-driven** — เนื้อหาต้องแยกออกจาก JSX ทั้งหมด
> อยากเพิ่มโปรเจกต์ใหม่ = แก้ไฟล์เดียวใน `src/content/` โดยไม่แตะ component

## แยกให้ชัด: dictionary vs content

| | Dictionary (`src/i18n/`) | Content (`src/content/`) |
|---|---|---|
| เก็บอะไร | ข้อความ UI (label, ปุ่ม, heading) | ข้อมูลจริง (โปรเจกต์, ประวัติงาน, สกิล) |
| โครงสร้าง | nested object ของ string | array ของ typed object |
| 2 ภาษา | แยกไฟล์ `th.ts` / `en.ts` | **field เดียวเก็บทั้ง 2 ภาษา** (`Localized<T>`) |
| ทำไมต่างกัน | ข้อความ UI ครบทุก key เท่ากัน | item เดียวมี metadata ร่วม (รูป, ลิงก์, tech) ไม่ควรซ้ำ 2 ไฟล์ |

## Type กลาง — `src/types/content.ts`

```ts
import type { Locale } from '@/i18n/config';

/** ค่าที่ต้องแปล — ต้องมีครบทุก locale (tsc บังคับ) */
export type Localized<T = string> = Record<Locale, T>;

export interface Project {
  slug: string;                    // unique + stable — ใช้เป็น route และ React key
  title: string;                   // ชื่อโปรเจกต์ ไม่แปล
  summary: Localized;              // 1-2 บรรทัด ใช้ในการ์ด
  description: Localized<string[]>; // ย่อหน้าในหน้า detail
  role: Localized;
  tech: string[];                  // ชื่อเทคโนโลยี ไม่แปล
  year: number;
  featured: boolean;               // โชว์บนหน้าแรกไหม
  cover: ImageAsset;
  links?: { demo?: string; repo?: string; caseStudy?: string };
}

export interface ImageAsset {
  src: string;                     // path ใน /public หรือ URL ที่ตั้งค่าใน next.config
  alt: Localized;                  // alt ต้องแปล — a11y
  width: number;                   // ใส่เสมอ กัน layout shift
  height: number;
}

export interface ExperienceItem {
  id: string;
  company: string;
  position: Localized;
  startDate: string;               // 'YYYY-MM' — string เท่านั้น ห้าม Date object
  endDate: string | null;          // null = ปัจจุบัน
  summary: Localized<string[]>;
  tech: string[];
}

export interface SkillGroup {
  id: string;
  label: Localized;
  items: string[];
}

export interface SocialLink {
  id: string;
  label: string;                   // 'GitHub' — ชื่อแพลตฟอร์ม ไม่แปล
  href: string;
  icon: 'github' | 'linkedin' | 'email' | 'x';
}

export interface Profile {
  name: Localized;                 // ชื่อไทย/อังกฤษต่างกันได้
  headline: Localized;
  bio: Localized<string[]>;
  location: Localized;
  email: string;
  avatar: ImageAsset;
  resumeUrl: Localized;            // ไฟล์ CV แยกภาษาได้
  socials: SocialLink[];
}
```

## ตัวอย่าง content file

```ts
// src/content/projects.ts
import type { Project } from '@/types/content';

// explicit type = ถ้าลืม field ไหน tsc พังทันที
export const projects: Project[] = [
  {
    slug: 'inventory-dashboard',
    title: 'Inventory Dashboard',
    summary: {
      th: 'ระบบจัดการสต็อกสำหรับหน้าร้าน รองรับการรับสินค้าและตัดสต็อกแบบเรียลไทม์',
      en: 'Store inventory system with real-time receiving and stock adjustment.',
    },
    description: {
      th: ['ออกแบบ UI ทั้งหมด...', 'ลดเวลากรอกข้อมูลลง 40%...'],
      en: ['Designed the full UI...', 'Cut data entry time by 40%...'],
    },
    role: { th: 'Frontend Developer', en: 'Frontend Developer' },
    tech: ['React', 'TypeScript', 'Redux Toolkit'],
    year: 2025,
    featured: true,
    cover: {
      src: '/projects/inventory-dashboard.png',
      alt: { th: 'หน้าจอแดชบอร์ดจัดการสต็อก', en: 'Inventory dashboard screen' },
      width: 1280,
      height: 800,
    },
    links: { repo: 'https://github.com/...' },
  },
];
```

## Helper สำหรับอ่านค่าตามภาษา

```ts
// src/content/helpers.ts
import type { Locale } from '@/i18n/config';
import type { Localized, Project } from '@/types/content';

export const pick = <T,>(value: Localized<T>, locale: Locale): T => value[locale];

/** featured ก่อน แล้วเรียงปีใหม่→เก่า */
export const sortProjects = (items: Project[]): Project[] =>
  [...items].sort((a, b) => Number(b.featured) - Number(a.featured) || b.year - a.year);

export const getFeaturedProjects = (items: Project[], limit: number): Project[] =>
  sortProjects(items).filter((p) => p.featured).slice(0, limit);

export const getProjectBySlug = (items: Project[], slug: string): Project | undefined =>
  items.find((p) => p.slug === slug);
```

```tsx
// ใช้ใน component
<h3>{project.title}</h3>
<p>{pick(project.summary, locale)}</p>
<Image src={project.cover.src} alt={pick(project.cover.alt, locale)} {...} />
```

## กฎ

1. **`src/content/` ต้องเป็น data ล้วน** — ห้ามมี JSX, ห้าม import component, ห้ามมี logic (logic ไปที่ `helpers.ts`)
2. **ทุก array ต้องมี explicit type** (`: Project[]`) — ไม่พึ่ง inference
3. **`slug` / `id` ต้อง stable** (ไม่เปลี่ยนตามลำดับใน array) — ใช้เป็น React key และ route
4. **วันที่เก็บเป็น string** (`'2025-03'`) ไม่เก็บ `Date` object — serialize ข้าม server/client ได้ปลอดภัย
5. **รูปทุกใบต้องมี `width` / `height`** และ `alt` แบบ localized
6. **ห้าม hardcode รายการยาวใน JSX** — ถ้าเห็นรายการ ≥ 3 item ที่เป็นเนื้อหา ให้ย้ายมา `content/`
7. **ห้ามใส่ข้อมูลส่วนตัวที่ไม่ควร public** (เบอร์โทร, ที่อยู่บ้าน, เลขบัตร) — เว็บนี้เป็น static ทุกอย่างใน `content/` ถูก build เข้า bundle
8. เนื้อหายาวมาก (บทความ/case study) ค่อยพิจารณา MDX — **ยังไม่มีในโปรเจกต์ ต้องถามก่อนเพิ่ม**

## ห้าม

- ❌ ข้อความเนื้อหาอยู่ใน dictionary (`dict.projects.project1Title`) — ผิดที่
- ❌ label UI อยู่ใน content (`project.viewDemoLabel`) — ผิดที่
- ❌ ใช้ index ของ array เป็น key/id
- ❌ `content/` import อะไรจาก `components/`
- ❌ รูปที่ไม่มี alt หรือ alt ว่างที่ไม่ใช่รูปตกแต่ง
