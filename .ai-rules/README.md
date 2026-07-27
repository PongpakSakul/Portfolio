# AI Rules — Single Source of Truth

> **AI ทุกตัวต้องอ่านเอกสารในโฟลเดอร์นี้ก่อนแก้ไข code**
>
> Stubs ที่ตำแหน่งอื่น (AGENTS.md, CLAUDE.md, GEMINI.md, .kiro/steering/) ทุกตัวชี้มาที่นี่

## ภาพรวมโปรเจกต์

เว็บ **portfolio / profile ส่วนตัว** — static-first, เน้น SEO + ความเร็ว + a11y

| หัวข้อ | ค่าจริง |
|---|---|
| Framework | **Next.js 16 (App Router)** + React 19 + TypeScript strict |
| Styling | **Tailwind CSS v4** (CSS-first `@theme` ใน `globals.css` — ไม่มี `tailwind.config`) |
| Theme | Light/Dark ด้วย **class บน `<html>` + ปุ่ม toggle** |
| ภาษา | **2 ภาษา: `th` (default) + `en`** ผ่าน route segment `/[locale]` + ปุ่ม toggle |
| Data | **local typed content** ใน `src/content/` — ไม่มี backend, ไม่มี global state library |
| Form | Contact form ส่งอีเมลจริงผ่าน **Server Action** (validator เขียนเอง + Resend REST API ผ่าน `fetch`) |
| Dependency | **มีแค่ `next`, `react`, `react-dom`** — ทั้งเว็บไม่มี runtime dependency อื่น |
| Routing เสริม | `src/proxy.ts` (Next 16 เปลี่ยนชื่อจาก `middleware.ts`) ทำ locale redirect |
| Path alias | `@/` = `./src/` |
| Language | UI text ผ่าน dictionary, comment ภาษาไทยได้, identifier ภาษาอังกฤษ |

**สิ่งที่โปรเจกต์นี้ไม่มี (ห้ามเขียนโค้ดที่ import ของพวกนี้ถ้าไม่ได้ตกลงก่อน):**
Redux / RTK Query, styled-components, react-router, i18next, axios, component library ภายนอก, backend API ของตัวเอง

## คำสั่งที่ใช้ตรวจงาน

```bash
npm run dev          # dev server — ห้ามให้ AI รันเอง (เป็น long-running) ให้ผู้ใช้รัน
npx tsc --noEmit     # type check (โปรเจกต์เป็น noEmit — ห้ามใช้ tsc -b)
npm run lint         # eslint (eslint-config-next)
npm run build        # ต้องผ่านก่อนถือว่างานเสร็จ
```

## เอกสาร — อ่านตามลำดับก่อนแก้ไข

| # | ไฟล์ | เนื้อหา |
|---|---|---|
| 01 | [project-structure](guidelines/01-project-structure.md) | โครงโฟลเดอร์, App Router, Server vs Client Component |
| 02 | [conventions](guidelines/02-conventions.md) | naming, import order, file size limit, TypeScript |
| 03 | [styling-and-theming](guidelines/03-styling-and-theming.md) | Tailwind v4 tokens, dark mode toggle, responsive |
| 04 | [i18n](guidelines/04-i18n.md) | locale routing, dictionary, language toggle |
| 05 | [components](guidelines/05-components.md) | component inventory + กฎก่อนสร้างใหม่ |
| 06 | [content-model](guidelines/06-content-model.md) | โครงสร้างข้อมูล projects / experience / skills |
| 07 | [seo-and-metadata](guidelines/07-seo-and-metadata.md) | metadata API, OG image, sitemap, JSON-LD |
| 08 | [accessibility-and-performance](guidelines/08-accessibility-and-performance.md) | a11y, next/image, font, animation, budget |
| 09 | [forms-and-email](guidelines/09-forms-and-email.md) | contact form: Server Action + validate + ส่งเมล + กัน spam |
| 10 | [function-and-conditionals](guidelines/10-function-and-conditionals.md) | function design + if/switch/ternary style |
| 11 | [ids-and-keys](guidelines/11-ids-and-keys.md) | HTML `id` (label/anchor) + React `key` |
| 12 | [when-to-refactor](guidelines/12-when-to-refactor.md) | เมื่อไรต้องแยกไฟล์ + workflow กัน revert |

## ตัวอย่าง code

[examples/](examples/) — 5 ตัวอย่าง:

| ไฟล์ | pattern |
|---|---|
| [01-localized-server-page](examples/01-localized-server-page.tsx.md) | Server Component page + dictionary + metadata |
| [02-client-island-toggle](examples/02-client-island-toggle.tsx.md) | client island: theme toggle + language toggle |
| [03-content-data](examples/03-content-data.ts.md) | typed content + localized field |
| [04-contact-server-action](examples/04-contact-server-action.ts.md) | Server Action + validate + ส่งอีเมล |
| [05-section-component](examples/05-section-component.tsx.md) | section component + anchor id + a11y |

## กฎเหล็ก (TL;DR — ใช้ทุก AI ทุกการแก้)

1. **Server Component เป็น default** — ใส่ `'use client'` เฉพาะไฟล์ที่ต้องใช้ hook/event/browser API จริง และดัน client boundary ให้เป็น leaf ที่เล็กที่สุด
2. **`src/app/` มีแต่ไฟล์ของ App Router** (`page.tsx`, `layout.tsx`, `route.ts`, `sitemap.ts`, `opengraph-image.tsx`, `not-found.tsx`) — UI จริงอยู่ `src/components/` หรือ `src/features/<section>/`
3. **สี / spacing / font ใช้ token ของ Tailwind v4** ที่ประกาศใน `@theme` — ห้าม hex/rgb ใน component, ห้ามใช้ utility สีดิบของ Tailwind (`text-green-700`) ใน UI ของเว็บ
4. **Dark mode ผ่าน `dark:` variant เท่านั้น** — ห้ามอ่าน theme มาทำ conditional render (จะ flash + hydration mismatch)
5. **ทุก user-facing text มาจาก dictionary** (`th` + `en` ต้องมี key ครบทั้งคู่) — ห้าม hardcode ข้อความใน JSX
6. **เนื้อหา (projects, experience, skills) อยู่ใน `src/content/` แบบ typed** — ห้าม hardcode รายการยาวๆ ใน JSX
7. **รูปทุกใบใช้ `next/image`** (มี `alt`, `sizes`, `priority` เฉพาะรูป above-the-fold) — ห้าม `<img>` ดิบ; ลิงก์ภายในใช้ `next/link`
8. **ไม่เพิ่ม dependency ใหม่โดยไม่ถาม** — ถ้าจำเป็นให้ pin exact version (`npm i -E`)
9. **Secret อยู่ฝั่ง server เท่านั้น** — ห้ามใส่ API key ใน `NEXT_PUBLIC_*`, ห้าม log ค่า env
10. **ทุก route ต้องมี `metadata`** (title/description/canonical/OG) — ดู [07](guidelines/07-seo-and-metadata.md)
11. **Boolean expression อย่าใช้ `if/else`** — `if (x) return true; return false;` ผิด ใช้ `return Boolean(x)`; happy path ก่อน edge case — ดู [10](guidelines/10-function-and-conditionals.md)
12. **HTML `id` ใช้ kebab-case + มีเหตุผลรองรับ** (`<label htmlFor>` หรือ anchor nav) และ unique ทั้งหน้า; ห้าม `key={index}` ใน list ที่ filter/reorder ได้ — ดู [11](guidelines/11-ids-and-keys.md)
13. **ห้าม commit `console.log`** หรือ `// @ts-ignore` ที่ไม่มี comment อธิบาย
14. **ก่อนบอกว่าเสร็จ ต้องผ่าน** `npx tsc --noEmit` + `npm run lint` + `npm run build`

## Entry-point stubs (สำหรับ AI tools)

ไฟล์เหล่านี้เป็นแค่ stub ชี้มาที่ `.ai-rules/` — แก้เนื้อหาที่นี่ที่เดียว

| ไฟล์ | สำหรับ |
|---|---|
| [/AGENTS.md](../AGENTS.md) | cross-tool standard (Codex CLI, Copilot agent, Aider, Amp ฯลฯ) |
| [/CLAUDE.md](../CLAUDE.md) | Claude Code |
| [/GEMINI.md](../GEMINI.md) | Gemini CLI |
| [/.kiro/steering/project-rules.md](../.kiro/steering/project-rules.md) | Kiro IDE (steering, always included) |

> ยังไม่มี stub ของ Cursor / Windsurf / Cline ในโปรเจกต์นี้ — ถ้าจะเพิ่ม ให้สร้างเป็น stub ชี้มาที่ `.ai-rules/` เท่านั้น แล้วอัปเดตตารางนี้
