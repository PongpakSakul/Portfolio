# 05. Components

> **สถานะปัจจุบัน: `src/components/` ยังว่าง** — ไฟล์นี้คือ "แผนผังที่ตกลงกันไว้"
> **กฎ:** ก่อนสร้าง component ใหม่ ให้ (1) เช็คว่ามีในตารางนี้และมีไฟล์อยู่จริงแล้วหรือไม่ (2) ถ้าสร้างใหม่ **ต้องอัปเดตตารางในไฟล์นี้ในคอมมิตเดียวกัน**
> ห้ามเขียนโค้ดที่ import component ที่ยังไม่มีไฟล์จริง — ให้สร้างไฟล์นั้นก่อน

## `components/ui/` — primitive (ใช้ข้าม section)

| Component | ใช้สำหรับ | Client? | สร้างแล้ว |
|---|---|---|---|
| `Container` | wrapper กว้างสูงสุด + padding ซ้ายขวา | server | ☐ |
| `Section` | `<section>` + anchor id + spacing + heading slot | server | ☐ |
| `Button` | ปุ่ม (variant: `primary` / `outline` / `ghost`, size: `sm` / `md`) | server | ☐ |
| `LinkButton` | ลิงก์ที่หน้าตาเหมือนปุ่ม (wrap `next/link`) | server | ☐ |
| `Card` | กล่องเนื้อหา (`bg-surface` + border + radius) | server | ☐ |
| `Badge` | tag/ป้ายสกิล | server | ☐ |
| `Heading` | h1-h3 ที่คุม scale ให้ตรงกัน | server | ☐ |
| `Prose` | wrapper ของข้อความยาว (คุม line-height/max-width) | server | ☐ |
| `Input` / `Textarea` | field ของ contact form (label + error + aria) | server¹ | ☐ |
| `FormStatus` | แสดงผลลัพธ์ส่งฟอร์ม (`role="status"` / `role="alert"`) | server¹ | ☐ |
| `Icon` | wrapper ของ svg (`aria-hidden` default) | server | ☐ |
| `VisuallyHidden` | ข้อความสำหรับ screen reader | server | ☐ |

¹ เป็น presentational — state อยู่ที่ form ที่ครอบ (ดู [09](./09-forms-and-email.md))

## `components/layout/`

| Component | ใช้สำหรับ | Client? | สร้างแล้ว |
|---|---|---|---|
| `Header` | sticky header + nav + toggle 2 ตัว | server | ☐ |
| `Nav` | nav หลัก (anchor ไป section) | server | ☐ |
| `MobileNav` | เมนู hamburger | **client** | ☐ |
| `Footer` | footer + social link + ปีลิขสิทธิ์ | server | ☐ |
| `ThemeToggle` | สลับ light/dark (ดู [03](./03-styling-and-theming.md)) | **client** | ☐ |
| `LocaleToggle` | สลับ th/en (ดู [04](./04-i18n.md)) | **client** | ☐ |
| `SkipToContent` | ลิงก์ข้ามไปเนื้อหาหลัก (a11y) | server | ☐ |
| `ScrollToTop` | ปุ่มกลับขึ้นบน | **client** | ☐ |

## `features/<section>/` — section ของหน้าเว็บ

| Feature | Section component | ของข้างใน |
|---|---|---|
| `hero` | `HeroSection` | ชื่อ, ตำแหน่ง, CTA, `CopyEmailButton` (client) |
| `about` | `AboutSection` | ย่อหน้าแนะนำตัว, รูป, `SkillList` |
| `projects` | `ProjectsSection` | `ProjectCard`, `ProjectFilter` (client, ถ้ามี) |
| `experience` | `ExperienceSection` | `TimelineItem` |
| `contact` | `ContactSection` | `ContactForm` (client) + `actions.ts` (server) |

## กฎการออกแบบ component

### 1. Props interface ชัดเจน + ไม่รับ `any`

```tsx
interface ProjectCardProps {
  project: Project;          // type จาก @/types
  locale: Locale;
  labels: { viewDemo: string; viewCode: string };
  priority?: boolean;        // ส่ง true เฉพาะการ์ดแรกที่อยู่ above-the-fold
}
```

### 2. ห้ามส่ง `className` เข้าไปเพื่อ override style ของ component

```tsx
// ❌ เปิดช่องให้ style แตกกระจาย
<Card className="bg-red-500 p-0" />

// ✅ ถ้าต้องการหน้าตาต่าง → ทำเป็น variant
<Card variant="highlight" />
```

ยกเว้น: `Container`, `Section`, `Icon` รับ `className` ได้เฉพาะ layout utility (margin/width) — ไม่ใช่สี

### 3. Component ที่ต้อง interactive → แยกเป็น client island เล็กสุด

ดู [01](./01-project-structure.md#rule-ดัน-client-boundary-ให้เป็น-leaf)

### 4. ห้ามใส่ข้อความลง component ตรงๆ

```tsx
// ❌
<Button>ส่งข้อความ</Button>

// ✅ text มาจาก dictionary ผ่าน prop
<Button>{labels.submit}</Button>
```

### 5. Component ต้องไม่ไปดึง content เอง ถ้าไม่ใช่ section

- `*Section` = ดึง content จาก `@/content/*` ได้
- card / item / primitive = **รับ data ทาง props เท่านั้น** (เทสง่าย, reuse ได้)

### 6. Icon

- ใช้ inline svg component ใน `components/ui/icons/` หรือ icon library ที่ตกลงกันแล้วเท่านั้น (ยังไม่มี — ถ้าจะเพิ่มต้องถาม)
- icon ที่เป็นการตกแต่ง → `aria-hidden="true"`
- icon ที่เป็นปุ่มเดี่ยว → ปุ่มต้องมี `aria-label`

## ห้าม

- ❌ import component ที่ยังไม่มีไฟล์จริง
- ❌ สร้าง `Button` / `Card` ตัวที่สอง — เพิ่ม variant ในตัวเดิม
- ❌ ใส่ `'use client'` ที่ section หรือ layout ทั้งก้อน
- ❌ สร้าง component ใน `src/app/`
- ❌ ก็อป class ชุด container/section spacing ซ้ำหลายที่ — ใช้ `Container` / `Section`
- ❌ เพิ่ม UI library ภายนอก (MUI, shadcn ทั้งชุด, Chakra) โดยไม่ถามก่อน
