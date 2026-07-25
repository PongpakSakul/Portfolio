# 03. Styling & Theming (Tailwind v4)

## รู้ก่อน

- โปรเจกต์นี้ใช้ **Tailwind CSS v4** — config เป็น **CSS-first** ที่ [src/app/globals.css](../../src/app/globals.css)
- **ไม่มี** `tailwind.config.js` — อย่าสร้าง เว้นแต่จำเป็นจริงและถามก่อน
- **ไม่มี** styled-components / CSS-in-JS / CSS module — ใช้ Tailwind utility เป็นหลัก
- Dark mode = **class `dark` บน `<html>`** + ปุ่ม toggle (ไม่ใช่ `prefers-color-scheme` เพียวๆ)

## Design tokens — ประกาศใน `@theme`

**ห้าม hard-code สีในไฟล์ component** ทุกสีต้องเป็น semantic token

```css
/* src/app/globals.css */
@import "tailwindcss";

/* เปิด dark: variant แบบ class-based (จำเป็นสำหรับปุ่ม toggle) */
@custom-variant dark (&:where(.dark, .dark *));

@theme {
  /* palette ดิบ — ใช้เฉพาะเป็น source ของ semantic token */
  --color-brand-50:  #f0f7ff;
  --color-brand-500: #2f6fed;
  --color-brand-600: #1f57c9;

  /* typography */
  --font-sans: var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif;
  --font-mono: var(--font-geist-mono), ui-monospace, monospace;

  /* layout */
  --spacing-section: 6rem;      /* ระยะห่างระหว่าง section */
  --radius-card: 0.875rem;
}

/* semantic token — ค่าเปลี่ยนตาม theme */
:root {
  --color-bg: #ffffff;
  --color-surface: #f7f8fa;
  --color-fg: #171717;
  --color-muted-fg: #5b6472;
  --color-border: #e3e6ea;
  --color-accent: var(--color-brand-600);
}

.dark {
  --color-bg: #0b0d10;
  --color-surface: #14171c;
  --color-fg: #ededed;
  --color-muted-fg: #9aa4b2;
  --color-border: #262b33;
  --color-accent: #7aa2ff;      /* ต้องผ่าน contrast บนพื้นมืด */
}

/* ผูก CSS variable เข้ากับ utility ของ Tailwind */
@theme inline {
  --color-background: var(--color-bg);
  --color-surface: var(--color-surface);
  --color-foreground: var(--color-fg);
  --color-muted: var(--color-muted-fg);
  --color-border: var(--color-border);
  --color-accent: var(--color-accent);
}
```

### ใช้ใน component

```tsx
// ✅ ดี — semantic token, dark mode ได้ฟรีเพราะ variable เปลี่ยนเอง
<article className="bg-surface text-foreground border border-border rounded-card p-6">
  <h3 className="text-lg font-semibold">{project.title}</h3>
  <p className="text-muted mt-2">{project.summary}</p>
</article>

// ❌ ไม่ดี — สีดิบของ Tailwind, ต้องเขียน dark: คู่ทุกที่ + ไม่ผูกกับ design
<article className="bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100">

// ❌ ไม่ดี — inline hex
<div style={{ backgroundColor: '#0b0d10' }}>
```

> `dark:` ยังใช้ได้กับกรณีที่ token ไม่ครอบ (เช่น `dark:opacity-80`, ปรับ shadow, สลับรูป) — แต่สีหลักต้องมาจาก token

## Spacing / layout convention

- ใช้ **spacing scale ของ Tailwind** (`p-4`, `gap-6`, `mb-8`) — ไม่ใช้ arbitrary px (`mb-[16px]`) เว้นแต่ต้อง match ค่าที่คำนวณจริง
- **Mobile-first**: เขียน base = mobile แล้วเพิ่ม `sm: md: lg:` ตามลำดับ
- breakpoint ที่ใช้จริง: `sm` (640) เลี่ยงถ้าไม่จำเป็น, **`md` (768) = tablet**, **`lg` (1024) = desktop**, `xl` ใช้เฉพาะกำหนดความกว้างสูงสุด
- container กลาง: `mx-auto w-full max-w-5xl px-4 md:px-6` — ทำเป็น component `<Container>` แล้วใช้ซ้ำ ห้าม copy class ชุดนี้กระจาย
- ระยะห่างระหว่าง section ใช้ token เดียว (`py-(--spacing-section)` หรือ utility ที่ map ไว้) ไม่สุ่มค่าเอง

## Class list ที่ยาว → ใช้ `cn()` + จัดกลุ่ม

```ts
// src/utils/cn.ts
export const cn = (...classes: Array<string | false | null | undefined>): string =>
  classes.filter(Boolean).join(' ');
```

```tsx
// ✅ จัดกลุ่มตามหมวด: layout → spacing → typography → color → state
<button
  className={cn(
    'inline-flex items-center justify-center gap-2',
    'h-11 rounded-full px-6',
    'text-sm font-medium',
    'bg-accent text-background',
    'transition-colors hover:opacity-90',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
    isFullWidth && 'w-full',
  )}
/>
```

**ถ้า class list เกิน ~8 กลุ่ม หรือมี variant ≥ 3 แบบ** → ทำเป็น ui primitive ใน `components/ui/` พร้อม variant map:

```tsx
const VARIANTS = {
  primary: 'bg-accent text-background hover:opacity-90',
  outline: 'border border-border text-foreground hover:bg-surface',
  ghost: 'text-muted hover:text-foreground',
} as const;
```

## Dark mode — กฎการทำ toggle

1. ปุ่ม toggle เป็น **client island** ที่ `components/layout/ThemeToggle.tsx`
2. เก็บค่าไว้ที่ **`localStorage`** (key: `theme`) + ค่าเริ่มต้น = `system`
3. ต้องมี **inline script ใน root layout** ที่เซ็ต class `dark` ก่อน paint เพื่อกัน flash
4. `<html>` ต้องมี `suppressHydrationWarning` (เพราะ class ถูกแก้ก่อน hydrate)
5. เพิ่ม `<meta name="theme-color">` ทั้ง 2 โหมด

```tsx
// app/layout.tsx (Server Component)
<html lang="th" suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable}`}>
  <head>
    <script
      // กัน FOUC: ตั้ง class ก่อน React hydrate
      dangerouslySetInnerHTML={{
        __html: `(function(){try{var t=localStorage.getItem('theme');var d=t==='dark'||((!t||t==='system')&&matchMedia('(prefers-color-scheme:dark)').matches);document.documentElement.classList.toggle('dark',d);}catch(e){}})();`,
      }}
    />
  </head>
  <body className="bg-background text-foreground font-sans antialiased">{children}</body>
</html>
```

### ห้ามในเรื่อง theme

- ❌ อ่าน theme มาทำ conditional render (`{theme === 'dark' ? <A/> : <B/>}`) → hydration mismatch; ใช้ `dark:` variant หรือซ้อน 2 element แล้วซ่อนด้วย CSS
- ❌ ตั้ง `font-family` ใน `body` แบบ hard-code ทับ `next/font` — ใช้ `font-sans` ที่ map กับ `--font-geist-sans`
- ❌ ใช้ `next-themes` หรือ lib อื่นถ้ายังไม่ได้ตกลง — pattern ข้างบนพอสำหรับเว็บนี้แล้ว
- ❌ ลืมเช็ค contrast ในโหมดมืด (ดู [08](./08-accessibility-and-performance.md))

## ห้าม (สรุป)

- ❌ hex / rgb / hsl ในไฟล์ `.tsx`
- ❌ utility สีดิบของ Tailwind (`text-slate-500`, `bg-zinc-900`) ใน UI จริง
- ❌ `style={{ ... }}` ยกเว้นค่าที่ dynamic จริง (เช่น `style={{ '--progress': pct }}`)
- ❌ สร้างไฟล์ `.css` เพิ่ม — ทุกอย่างอยู่ใน `globals.css` + utility
- ❌ `!important` / `@apply` (ถ้าคิดว่าต้องใช้ `@apply` แปลว่าควรทำเป็น component)
- ❌ arbitrary value ซ้ำๆ หลายที่ (`w-[347px]`) — ถ้าซ้ำ 3 ครั้ง ให้ทำเป็น token
