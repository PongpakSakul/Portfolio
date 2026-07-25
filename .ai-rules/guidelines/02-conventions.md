# 02. Coding Conventions

## Naming

| ของ | รูปแบบ | ตัวอย่าง |
|---|---|---|
| Component file | PascalCase + `.tsx` | `ProjectCard.tsx`, `ThemeToggle.tsx` |
| Section component | `<Name>Section.tsx` | `HeroSection.tsx`, `ContactSection.tsx` |
| App Router file | ตามที่ Next กำหนด (lowercase) | `page.tsx`, `layout.tsx`, `route.ts`, `sitemap.ts` |
| Hook file | `use` + camelCase + `.ts` | `useScrollSpy.ts`, `useMediaQuery.ts` |
| Util file | camelCase + `.ts` | `formatDate.ts`, `slugify.ts`, `cn.ts` |
| Content file | camelCase พหูพจน์ + `.ts` | `projects.ts`, `experience.ts` |
| Dictionary | locale code + `.ts` | `th.ts`, `en.ts` |
| Server Action file | `actions.ts` (หรือ `<domain>Actions.ts`) | `features/contact/actions.ts` |
| Type/Interface | PascalCase | `Project`, `Locale`, `ContactFormState` |
| Constant | UPPER_SNAKE_CASE | `MAX_MESSAGE_LENGTH`, `LOCALES` |
| Boolean | `is` / `has` / `can` / `should` prefix | `isSubmitting`, `hasError`, `canSubmit` |
| Handler | `handle` prefix | `handleSubmit`, `handleToggleTheme` |
| CSS token | kebab-case ใน `@theme` | `--color-surface`, `--color-muted-fg` |

**Component export:** ใช้ `export default` สำหรับ page/layout/section, ใช้ **named export** สำหรับ component ย่อยและ ui primitive

## Imports — เรียงตามลำดับนี้

```tsx
// 1. 'use client' / 'use server' (ต้องเป็นบรรทัดแรกสุดของไฟล์)
'use client';

// 2. React
import { useState, useCallback } from 'react';

// 3. Next
import Image from 'next/image';
import Link from 'next/link';

// 4. 3rd party
import { z } from 'zod';

// 5. absolute imports ของโปรเจกต์ (alias @/) — เรียง i18n → content → components → hooks → utils → types
import { getDictionary } from '@/i18n/getDictionary';
import { projects } from '@/content/projects';
import { Button } from '@/components/ui/Button';
import { cn } from '@/utils/cn';
import type { Locale } from '@/i18n/config';

// 6. relative imports (./ , ../)
import { ProjectCard } from './components/ProjectCard';
```

> ใช้ alias `@/` (= `src/`) เป็นหลัก — `../` ใช้ได้เฉพาะภายใน feature เดียวกัน
> `import type` แยกจาก value import เสมอ

## File size limits

| ประเภท | Soft limit | Hard limit (ต้องแยกแล้ว) |
|---|---|---|
| `page.tsx` / `layout.tsx` | 100 บรรทัด | **150** |
| Section component | 150 บรรทัด | **250** |
| Sub-component / ui primitive | 120 บรรทัด | **200** |
| Client island | 100 บรรทัด | **150** |
| Hook | 100 บรรทัด | **150** |
| Util / helper | 80 บรรทัด | **120** |
| Server Action file | 100 บรรทัด | **150** |
| Dictionary / content data | ไม่จำกัด | — (เป็น data ไม่ใช่ logic) |

> **ถ้าจะเขียนเกิน hard limit → หยุด แล้วแยกไฟล์ก่อน** (ดู [12-when-to-refactor.md](./12-when-to-refactor.md))

## TypeScript

- `strict: true` อยู่แล้ว — **ห้ามปิด**
- **ห้าม `any`** ถ้าไม่จำเป็น; ถ้าต้อง cast ให้เริ่มจาก `unknown` แล้ว narrow
- `// @ts-expect-error` ดีกว่า `// @ts-ignore` และต้องมี comment บอกเหตุผล
- `interface` สำหรับ object shape (props, content item), `type` สำหรับ union/intersection/utility
- Props ของ component → `interface <Component>Props`
- Content array ต้องมี explicit type: `export const projects: Project[] = [...]` (จะได้ error ตอน content ขาด field)
- Util ที่ export ต้องใส่ explicit return type
- `as const` สำหรับ literal tuple/config (`export const LOCALES = ['th', 'en'] as const`)

## React patterns

- Server Component ก่อนเสมอ — ดู [01](./01-project-structure.md#server-vs-client-component--กฎสำคัญที่สุดของโปรเจกต์นี้)
- `useMemo` / `useCallback` ใช้เมื่อมีเหตุผลจริง (ส่งเข้า memoized child, dep ของ effect, คำนวณหนัก) — ไม่ต้องใส่ทุกที่
- `useState` เกิน 6 ตัวใน component เดียว → รวมเป็น object หรือแยกเป็น hook
- ฟอร์มใช้ `useActionState` + Server Action (ดู [09](./09-forms-and-email.md)) — ไม่ต้องลง form library
- ไม่ต้องมี global state library; state ที่แชร์จริงๆ (theme) ใช้ context ที่ layout เดียว

## Event handlers — กฎการ extract

### Rule: inline handler ใน JSX prop ห้ามเกิน **3 บรรทัด**

| ขนาด logic | วิธีเขียน |
|---|---|
| 1-3 บรรทัด | inline arrow ได้ — `onClick={() => setOpen(true)}` |
| > 3 บรรทัด หรือมี logic จริง | **ต้อง extract** เป็น `handle*` function |
| ส่งลง memoized child | ต้อง `useCallback` |
| handler ใน `.map()` | extract เป็น component ย่อย หรือ bind ค่าผ่าน data attribute |

```tsx
// ❌ ไม่ดี
<button onClick={() => {
  const next = theme === 'dark' ? 'light' : 'dark';
  setTheme(next);
  localStorage.setItem('theme', next);
  document.documentElement.classList.toggle('dark', next === 'dark');
}} />

// ✅ ดี
const handleToggleTheme = useCallback(() => {
  setTheme(theme === 'dark' ? 'light' : 'dark');
}, [theme, setTheme]);

<button onClick={handleToggleTheme} />
```

## Comments

- เขียน comment เฉพาะ **"ทำไม"** ไม่ใช่ "ทำอะไร"
  - ❌ `// map projects` — ✅ `// เรียงตาม featured ก่อน เพราะหน้าแรกโชว์แค่ 3 ตัว`
- comment ภาษาไทยได้
- ไม่ต้องเขียน docstring ยาว — 1 บรรทัดพอ
- JSDoc ใส่เฉพาะ util ที่ signature ไม่ชัด

## Environment variables

- Server-only secret: ไม่มี prefix (`RESEND_API_KEY`, `CONTACT_TO_EMAIL`)
- ค่าที่ client เห็นได้: `NEXT_PUBLIC_*` (เช่น `NEXT_PUBLIC_SITE_URL`) — **ต้องถือว่าเป็นค่าสาธารณะ**
- อ่าน env ผ่าน `src/lib/env.ts` ที่ validate ด้วย zod ตอน boot — ไม่ใช่ `process.env.X!` กระจายทั่วโค้ด
- มี `.env.example` ที่ list key ทุกตัว (ค่าว่าง) — `.env.local` ต้องอยู่ใน `.gitignore`
- **ห้าม** log ค่า env, **ห้าม** ใส่ secret ลง client component / `NEXT_PUBLIC_*`

## ห้าม

- ❌ `console.log` ค้างใน code ที่ commit (`console.error` ใน catch ของ server action = OK)
- ❌ `// @ts-ignore` ที่ไม่มี comment
- ❌ `<img>`, `<a href="/internal">` — ใช้ `next/image`, `next/link`
- ❌ `alert()` / `confirm()` — ใช้ inline message หรือ toast component ของเรา
- ❌ Magic number ที่ไม่มีชื่อ → ใส่ named const
- ❌ เพิ่ม dependency ใหม่โดยไม่ถามผู้ใช้ (ถ้าเพิ่ม ให้ pin exact ด้วย `npm i -E`)
- ❌ แก้ `tsconfig.json` strictness หรือ `eslint.config.mjs` เพื่อให้ error หาย — แก้โค้ดแทน
