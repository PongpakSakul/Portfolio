# 01. Project Structure & Server/Client Boundary

## Folder layout

โครงจริงในโปรเจกต์ (one-page portfolio, 2 ภาษา):

```
src/
├── app/                              # App Router เท่านั้น — ห้ามวาง UI ทั่วไปที่นี่
│   ├── globals.css                   # Tailwind v4 entry + @custom-variant dark + @theme tokens
│   ├── sitemap.ts
│   ├── robots.ts
│   └── [locale]/                     # th | en
│       ├── layout.tsx                # ★ root layout ตัวจริง (มี html/body, font, theme script, Header/Footer)
│       ├── page.tsx                  # หน้าเดียวของเว็บ — ประกอบ 6 section
│       ├── opengraph-image.tsx       # OG image 1200×630 ต่อ locale
│       └── not-found.tsx
├── components/
│   ├── ui/                           # Container, Section, Button/LinkButton, Card, Badge, Field, icons
│   └── layout/                       # Header, Footer, SkipToContent, ThemeToggle*, LocaleToggle*, MobileNav*, navItems
├── features/                         # 1 โฟลเดอร์ = 1 section บนหน้าเว็บ
│   ├── hero/HeroSection.tsx
│   ├── about/AboutSection.tsx
│   ├── skills/SkillsSection.tsx
│   ├── projects/{ProjectsSection.tsx, components/ProjectCard.tsx}
│   ├── experience/{ExperienceSection.tsx, components/TimelineItem.tsx}
│   └── contact/{ContactSection.tsx, components/ContactForm.tsx*, actions.ts, validation.ts, types.ts}
├── content/                          # เนื้อหาจริง (typed) — ดู 06-content-model.md
│   ├── profile.ts, projects.ts, experience.ts, skills.ts
│   └── helpers.ts                    # pick, sortProjects, getFeaturedProjects, getProjectInitials
├── i18n/                             # ดู 04-i18n.md
│   ├── config.ts                     # LOCALES, DEFAULT_LOCALE, type Locale
│   ├── getDictionary.ts
│   └── dictionaries/{th.ts, en.ts}
├── lib/                              # site.ts, env.ts, mailer.ts, rateLimit.ts (server-only)
├── utils/                            # cn, cookie, formatDate, interpolate
├── types/content.ts
└── proxy.ts                          # locale redirect (Next 16 เปลี่ยนชื่อจาก middleware.ts)
```

`*` = client island — ทั้งโปรเจกต์มีแค่ 4 ไฟล์: `ThemeToggle`, `LocaleToggle`, `MobileNav`, `ContactForm`

**หมายเหตุสำคัญ 2 ข้อ**
1. **ไม่มี `app/layout.tsx`** — `app/[locale]/layout.tsx` ทำหน้าที่เป็น root layout เพราะเป็นตัวเดียวที่รู้ภาษาจึงตั้ง `<html lang>` ได้ถูก ห้ามเพิ่ม `app/layout.tsx` กลับมา (จะทำให้มี `<html>` ซ้อนกัน)
2. **ยังไม่มีหน้า project detail** — การ์ดผลงานลิงก์ออกไป demo/repo ถ้าจะเพิ่มหน้า detail ให้สร้าง `app/[locale]/projects/[slug]/page.tsx` (type `Project.slug` รองรับไว้แล้ว) และเพิ่มเข้า `sitemap.ts`
3. **ยังไม่มี `hooks/` และ `app/api/`** — สร้างเมื่อจำเป็นจริง (ฟอร์มใช้ Server Action จึงไม่ต้องมี route handler)

## ลงไฟล์ที่ไหน — Decision tree

| ของชิ้นนี้... | ไปที่... |
|---|---|
| route (หน้าเว็บ) | `app/[locale]/<path>/page.tsx` — บางที่สุด แค่ประกอบ section |
| การ redirect / rewrite ระดับ request | `src/proxy.ts` (ห้ามสร้าง `middleware.ts` — deprecated ใน Next 16) |
| section ของหน้าแรก (Hero, About, Contact) | `features/<section>/<Section>Section.tsx` |
| component เล็กที่ใช้แค่ใน section นั้น | `features/<section>/components/` |
| primitive ที่ใช้ ≥ 2 ที่ (Button, Card, Badge) | `components/ui/` |
| Header / Footer / Nav / toggle | `components/layout/` |
| ข้อความ UI (label, heading, ปุ่ม) | `i18n/dictionaries/{th,en}.ts` |
| เนื้อหา (project, งาน, สกิล, ข้อมูลตัวเอง) | `content/*.ts` |
| pure function (format date, slugify) | `utils/` |
| client hook (useMediaQuery, useScrollSpy) | `hooks/` |
| ตัวเชื่อม service ภายนอก (email, analytics) | `lib/` |
| type ที่ใช้ทั้ง content + component | `types/` |

## ห้าม

- ❌ วาง component ทั่วไปใน `src/app/` — `app/` มีแต่ไฟล์พิเศษของ App Router
- ❌ สร้าง `src/pages/` — โปรเจกต์นี้ใช้ App Router เท่านั้น
- ❌ สร้าง folder ใหม่ระดับ `src/` โดยไม่อัปเดตไฟล์นี้
- ❌ import ข้าม feature (`features/about` → `features/contact`) — ของที่ใช้ร่วมย้ายไป `components/` หรือ `utils/`

---

## Server vs Client Component — กฎสำคัญที่สุดของโปรเจกต์นี้

### Default = Server Component

ไม่ต้องใส่อะไรเลย ได้ประโยชน์: ไม่ส่ง JS ไป client, อ่าน content/env ได้ตรงๆ

```tsx
// features/about/AboutSection.tsx  — Server Component (ไม่มี 'use client')
import { getDictionary } from '@/i18n/getDictionary';
import type { Locale } from '@/i18n/config';

export default async function AboutSection({ locale }: { locale: Locale }) {
  const dict = await getDictionary(locale);
  return (
    <section id="about" aria-labelledby="about-heading">
      <h2 id="about-heading">{dict.about.heading}</h2>
      <p>{dict.about.body}</p>
    </section>
  );
}
```

### ใส่ `'use client'` เมื่อไร

| ต้องใส่ | ไม่ต้องใส่ |
|---|---|
| ใช้ `useState` / `useEffect` / `useRef` / context | render ข้อความ/รูป/ลิงก์เฉยๆ |
| มี event handler (`onClick`, `onSubmit`, `onChange`) | ส่ง Server Action ไปที่ `<form action={...}>` (form ธรรมดาไม่ต้อง client) |
| ใช้ browser API (`window`, `localStorage`, `matchMedia`) | อ่าน content จาก `src/content/` |
| ใช้ lib ที่เป็น client-only (เช่น animation library ที่มี hook) | ใช้ `next/image`, `next/link` |

### Rule: ดัน client boundary ให้เป็น leaf

```tsx
// ❌ ไม่ดี — ใส่ 'use client' ที่ section ทั้งก้อน เพราะมีแค่ปุ่มเดียวที่ interactive
'use client';
export default function HeroSection() {
  const [open, setOpen] = useState(false);
  return <section>{/* 80 บรรทัด static content */}<button onClick={...} /></section>;
}

// ✅ ดี — section เป็น Server Component, แยกเฉพาะปุ่มเป็น client island
// features/hero/HeroSection.tsx  (server)
import { CopyEmailButton } from './components/CopyEmailButton';  // 'use client' อยู่ในไฟล์นั้น
export default function HeroSection({ dict }: Props) {
  return <section>{/* static content */}<CopyEmailButton label={dict.hero.copyEmail} /></section>;
}
```

### ข้อจำกัดที่ต้องจำ

- Server Component **ห้าม** ใช้ hook / event handler / `window`
- Client Component **ห้าม** เป็น `async` function
- **ห้าม** import ไฟล์ที่มี secret (email client, `process.env` ฝั่ง server) เข้า client component — จะรวมเข้า bundle
- ส่ง prop จาก server → client ได้เฉพาะค่า **serializable** (ห้ามส่ง function ยกเว้น Server Action, ห้ามส่ง class instance, `Date` ให้แปลงเป็น ISO string ก่อน)
- `params` และ `searchParams` ใน Next 16 เป็น **Promise** — ต้อง `await` เสมอ

```tsx
// app/[locale]/projects/[slug]/page.tsx
export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ locale: Locale; slug: string }>;
}) {
  const { locale, slug } = await params;
  // ...
}
```

## Route file checklist

ทุก `page.tsx` ต้องมี:
- [ ] `await params` ก่อนใช้ `locale` / `slug`
- [ ] `export const metadata` หรือ `generateMetadata` (ดู [07](./07-seo-and-metadata.md))
- [ ] `generateStaticParams` ถ้าเป็น dynamic segment (locale, slug)
- [ ] ไม่มี logic เยอะ — แค่ดึง dictionary/content แล้วส่งลง section (< 150 บรรทัด)
