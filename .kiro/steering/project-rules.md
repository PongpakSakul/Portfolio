---
inclusion: always
---

# Kiro Steering — Portfolio

> **Single source of truth: [.ai-rules/](../../.ai-rules/)** — ห้ามเขียนกฎซ้ำในไฟล์นี้ แก้ที่ `.ai-rules/` เท่านั้น

## Stack จริงของโปรเจกต์ (อย่าเดา)

Next.js 16 App Router + React 19 + TypeScript strict + Tailwind CSS v4 (CSS-first `@theme`)
2 ภาษา `th`/`en` ผ่าน route `/[locale]` + ปุ่ม toggle · dark mode ด้วย class + ปุ่ม toggle
content เป็น typed data ใน `src/content/` · contact form ส่งอีเมลจริงผ่าน Server Action
alias `@/` = `./src/`

**ไม่มีในโปรเจกต์นี้:** Redux/RTK Query, styled-components, react-router, i18next, axios, UI library ภายนอก
ห้ามเขียนโค้ดที่ import ของพวกนี้โดยไม่ขออนุมัติ

## อ่านก่อนแก้โค้ดทุกครั้ง

- #[[file:../../.ai-rules/README.md]]
- `.ai-rules/guidelines/` — 12 หัวข้อ (structure/RSC, conventions, styling, i18n, components, content, SEO, a11y+perf, forms, function style, id/keys, refactor)
- `.ai-rules/examples/` — 5 ตัวอย่าง pattern จริง

## กฎที่พลาดบ่อยที่สุด

1. Server Component เป็น default — `'use client'` เฉพาะ leaf ที่ interactive จริง
2. `params` เป็น Promise ต้อง `await`
3. ข้อความ UI → `src/i18n/dictionaries/{th,en}.ts` · เนื้อหา → `src/content/`
4. สีใช้ semantic token (`bg-surface`, `text-muted`) ห้าม hex / ห้าม `bg-gray-900`
5. dark mode ใช้ `dark:` variant ห้าม conditional render ตาม theme
6. `next/image` + `next/link` เท่านั้น
7. ไม่เพิ่ม dependency ใหม่โดยไม่ถาม
8. ก่อนบอกว่าเสร็จ: `npx tsc --noEmit` + `npm run lint` + `npm run build` (ห้ามใช้ `tsc -b`)
9. `npm run dev` เป็น long-running — ให้ผู้ใช้รันเอง
