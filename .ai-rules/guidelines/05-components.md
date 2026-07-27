# 05. Components

> **กฎ:** ก่อนสร้าง component ใหม่ ให้เช็คตารางนี้ก่อน — ถ้ามีอยู่แล้วให้ใช้/เพิ่ม variant ไม่สร้างตัวที่สอง
> ถ้าสร้างใหม่ **ต้องอัปเดตตารางในไฟล์นี้ในคอมมิตเดียวกัน**

## `components/ui/` — primitive

| ไฟล์ | export | ใช้สำหรับ | Client? |
|---|---|---|---|
| `Container.tsx` | `Container` | คุมความกว้างสูงสุด (`max-w-6xl`) + padding ซ้ายขวา | server |
| `Section.tsx` | `Section` | `<section>` + anchor id + `scroll-mt` + eyebrow/heading/intro + `aria-labelledby` | server |
| `Button.tsx` | `Button`, `LinkButton` | ปุ่ม (`primary` / `outline` / `ghost`, size `sm` / `md`) และลิงก์หน้าตาปุ่ม | server |
| `Card.tsx` | `Card` | กล่องเนื้อหา (`default` / `interactive` / `highlight`), เลือก tag ได้ (`div` / `article` / `li`) | server |
| `Badge.tsx` | `Badge` | ป้าย/tag (`neutral` / `accent` / `success`) | server |
| `Field.tsx` | `InputField`, `TextareaField` | field ของฟอร์ม พร้อม label + error + `aria-invalid` / `aria-describedby` | server |
| `icons.tsx` | `ArrowRightIcon`, `ArrowUpIcon`, `ExternalLinkIcon`, `CodeIcon`, `MenuIcon`, `CloseIcon`, `SunIcon`, `MoonIcon`, `MailIcon`, `MapPinIcon`, `GitHubIcon`, `LinkedInIcon`, `SOCIAL_ICON` | ไอคอน inline svg (`aria-hidden` ทุกตัว) | server |

**ยังไม่มี (สร้างเมื่อจำเป็น):** `Heading`, `Prose`, `VisuallyHidden` (ใช้ `sr-only` ของ Tailwind แทนได้)

## `components/layout/`

| ไฟล์ | export | ใช้สำหรับ | Client? |
|---|---|---|---|
| `Header.tsx` | `Header` | sticky header + logo + nav + toggle 2 ตัว + CTA | server |
| `Footer.tsx` | `Footer` | ชื่อ + tagline + social + ลิขสิทธิ์ + back to top | server |
| `SkipToContent.tsx` | `SkipToContent` | ลิงก์ข้ามไป `#main` (a11y) | server |
| `navItems.ts` | `NAV_ITEMS`, `ResolvedNavItem` | รายการ anchor ของ nav (id คงที่ทั้ง 2 ภาษา) | — |
| `ThemeToggle.tsx` | `ThemeToggle` | สลับ light/dark (`useSyncExternalStore` อ่าน class จาก DOM) | **client** |
| `LocaleToggle.tsx` | `LocaleToggle` | สลับ th/en โดยเปลี่ยน segment แรกของ path + เขียน cookie | **client** |
| `MobileNav.tsx` | `MobileNav` | เมนู hamburger (`aria-expanded`, ปิดด้วย Esc, คืน focus) | **client** |

**ยังไม่มี:** `ScrollToTop` (ตอนนี้ใช้ anchor `#home` ใน Footer — ไม่ต้องใช้ JS)

## `features/<section>/` — section ของหน้าเว็บ

| Feature | Section (default export) | ของข้างใน |
|---|---|---|
| `hero` | `HeroSection` | badge สถานะรับงาน, h1 + gradient, CTA, การ์ดสถิติ 4 ใบ |
| `about` | `AboutSection` | bio จาก content, ที่ตั้ง, journey 2 รายการล่าสุด |
| `skills` | `SkillsSection` | 3 กลุ่มสกิลจาก `content/skills.ts` |
| `projects` | `ProjectsSection` | `components/ProjectCard` (รูป optional → fallback ตัวย่อ) |
| `experience` | `ExperienceSection` | `components/TimelineItem` |
| `contact` | `ContactSection` | การ์ดข้อมูลติดต่อ + `components/ContactForm` (client) + `actions.ts` |

## กฎการออกแบบ component

### 1. Props interface ชัดเจน ไม่รับ `any`

```tsx
interface ProjectCardProps {
  project: Project;
  locale: Locale;
  labels: ProjectCardLabels;   // ข้อความที่แปลแล้ว
  priority?: boolean;          // true เฉพาะการ์ดแรก
}
```

### 2. ห้ามส่ง `className` เพื่อ override สีของ component

```tsx
<Card className="bg-red-500" />   // ❌
<Card variant="highlight" />      // ✅
```

`Container`, `Section`, `Card`, `Badge`, `Button` รับ `className` ได้เฉพาะ utility ของ layout (width / margin / flex / grid) — ไม่ใช่สี

### 3. ข้อความมาจาก dictionary ผ่าน props เสมอ

```tsx
<Button>{labels.submit}</Button>          // ✅
<Button>ส่งข้อความ</Button>                 // ❌
```

client component **ห้าม** import dictionary เอง — รับ slice ที่ต้องใช้ทาง props

### 4. Section ดึง content เองได้ / component ย่อยรับ props เท่านั้น

- `*Section` → `import { projects } from '@/content/projects'` ได้
- `ProjectCard`, `TimelineItem`, primitive ทั้งหมด → รับ data ทาง props

### 5. client island ต้องเป็น leaf ที่เล็กสุด

ดู [01](./01-project-structure.md#rule-ดัน-client-boundary-ให้เป็น-leaf)

### 6. Icon

- ทุกไอคอนใน `icons.tsx` ใส่ `aria-hidden` ไว้แล้ว — ปุ่ม/ลิงก์ที่มีแต่ไอคอนต้องมี `aria-label` เอง
- เพิ่มไอคอนใหม่ให้ใส่ในไฟล์เดียวกัน ตามรูปแบบเดิม (`viewBox="0 0 24 24"`, `stroke="currentColor"`)
- ห้ามเพิ่ม icon library ภายนอกโดยไม่ถาม

## ห้าม

- ❌ import component ที่ยังไม่มีไฟล์จริง — สร้างไฟล์ก่อน แล้วอัปเดตตารางนี้
- ❌ สร้าง `Button` / `Card` ตัวที่สอง — เพิ่ม variant ในตัวเดิม
- ❌ ใส่ `'use client'` ที่ section, layout หรือ Header ทั้งก้อน
- ❌ สร้าง component ใน `src/app/`
- ❌ ก็อป class ชุด container / section spacing ซ้ำ — ใช้ `Container` / `Section`
- ❌ เพิ่ม UI library ภายนอก (MUI, Chakra, shadcn ทั้งชุด) โดยไม่ถามก่อน
