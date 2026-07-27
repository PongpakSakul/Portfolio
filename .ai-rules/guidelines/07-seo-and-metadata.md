# 07. SEO & Metadata

> พอร์ตฟอลิโอมีเป้าหมายให้คนอื่นค้นเจอและแชร์ได้สวย — metadata คือ feature ไม่ใช่ของแถม

## Base setup

### `src/lib/site.ts` — ค่าคงที่ของเว็บ

```ts
export const SITE = {
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
  name: 'ชื่อ-นามสกุล',
  twitter: '@handle',       // ถ้ามี
} as const;
```

### Root layout — `metadataBase` + theme color

```tsx
// app/layout.tsx
import type { Metadata, Viewport } from 'next';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),      // จำเป็น ไม่งั้น OG url จะเป็น relative
  title: { default: SITE.name, template: `%s | ${SITE.name}` },
  authors: [{ name: SITE.name, url: SITE.url }],
  creator: SITE.name,
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0b0d10' },
  ],
};
```

## ทุก route ต้องมี metadata

### หน้า static ต่อ locale

```tsx
// app/[locale]/page.tsx
import type { Metadata } from 'next';
import { getDictionary } from '@/i18n/getDictionary';
import { LOCALES, type Locale } from '@/i18n/config';
import { SITE } from '@/lib/site';

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const dict = await getDictionary(locale);

  return {
    title: dict.meta.homeTitle,
    description: dict.meta.homeDescription,
    alternates: {
      canonical: `${SITE.url}/${locale}`,
      languages: { th: `${SITE.url}/th`, en: `${SITE.url}/en` },
    },
    openGraph: {
      type: 'website',
      url: `${SITE.url}/${locale}`,
      title: dict.meta.homeTitle,
      description: dict.meta.homeDescription,
      locale: locale === 'th' ? 'th_TH' : 'en_US',
      siteName: SITE.name,
    },
    twitter: { card: 'summary_large_image' },
  };
}
```

### หน้า dynamic (ยังไม่มีในโปรเจกต์ — ใช้เมื่อเพิ่มหน้า project detail)

> ตอนนี้เว็บเป็น one-page ไม่มี route `/projects/[slug]` ถ้าจะเพิ่ม ให้ทำตาม pattern นี้ แล้วอัปเดต `sitemap.ts` ด้วย

```tsx
// app/[locale]/projects/[slug]/page.tsx
export function generateStaticParams() {
  return LOCALES.flatMap((locale) => projects.map((p) => ({ locale, slug: p.slug })));
}

export async function generateMetadata({ params }): Promise<Metadata> {
  const { locale, slug } = await params;
  const project = getProjectBySlug(projects, slug);
  if (!project) return {};                       // ให้ notFound() จัดการต่อในหน้า

  const title = project.title;
  const description = pick(project.summary, locale);

  return {
    title,
    description,
    alternates: {
      canonical: `${SITE.url}/${locale}/projects/${slug}`,
      languages: {
        th: `${SITE.url}/th/projects/${slug}`,
        en: `${SITE.url}/en/projects/${slug}`,
      },
    },
    openGraph: {
      type: 'article',
      title,
      description,
      images: [{ url: project.cover.src, width: project.cover.width, height: project.cover.height }],
    },
  };
}
```

## Checklist ต่อ route

- [ ] `generateStaticParams` ครบทุก locale (และทุก slug ถ้าเป็น dynamic)
- [ ] `title` (ไม่เกิน ~60 ตัวอักษร) + `description` (~150) มาจาก dictionary หรือ content — **ห้าม hardcode**
- [ ] `alternates.canonical` = URL ของตัวเอง
- [ ] `alternates.languages` มีทั้ง `th` + `en`
- [ ] `openGraph` (type, title, description, image)
- [ ] `twitter.card = 'summary_large_image'`
- [ ] ถ้าเป็นหน้าที่ไม่ต้องการให้ index (draft, playground) → `robots: { index: false }`

## OG image

- ใช้ `opengraph-image.tsx` ต่อ segment (Next generate ให้อัตโนมัติ) หรือรูป static ใน `/public`
- ขนาด **1200×630**
- ถ้า generate ด้วย `ImageResponse` → ต้อง `export const size` และ `export const contentType`
- ข้อความบน OG image ต้องมาจาก dictionary ตาม locale

```tsx
// app/[locale]/opengraph-image.tsx
import { ImageResponse } from 'next/og';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'Portfolio cover';

export default async function Image({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const dict = await getDictionary(locale);
  return new ImageResponse(
    (
      <div style={{ display: 'flex', /* ต้องใส่ display เสมอ */ }}>
        {dict.meta.ogHeadline}
      </div>
    ),
    size,
  );
}
```

> ใน `ImageResponse` ใช้ inline style เท่านั้น (Tailwind ใช้ไม่ได้) และทุก element ที่มีลูกหลายตัวต้องมี `display: flex`

## `sitemap.ts` + `robots.ts`

```ts
// app/sitemap.ts
import type { MetadataRoute } from 'next';
import { LOCALES } from '@/i18n/config';
import { projects } from '@/content/projects';
import { SITE } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ['', '/projects'];
  const staticEntries = LOCALES.flatMap((locale) =>
    routes.map((route) => ({
      url: `${SITE.url}/${locale}${route}`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: route === '' ? 1 : 0.8,
    })),
  );
  const projectEntries = LOCALES.flatMap((locale) =>
    projects.map((p) => ({
      url: `${SITE.url}/${locale}/projects/${p.slug}`,
      lastModified: new Date(),
      priority: 0.6,
    })),
  );
  return [...staticEntries, ...projectEntries];
}
```

```ts
// app/robots.ts
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/' }],
    sitemap: `${SITE.url}/sitemap.xml`,
  };
}
```

## JSON-LD (structured data)

ใส่ `Person` schema ที่หน้าแรก 1 ที่ (ไม่ต้องใส่ทุกหน้า)

```tsx
// ใน app/[locale]/page.tsx — Server Component จึงปลอดภัย
const personSchema = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: pick(profile.name, locale),
  jobTitle: pick(profile.headline, locale),
  url: `${SITE.url}/${locale}`,
  sameAs: profile.socials.map((s) => s.href),
};

<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }} />
```

> ค่าใน JSON-LD ต้องมาจาก content ของเราเองเท่านั้น (ไม่มี user input) — ถ้าเป็น input จากภายนอกต้อง sanitize ก่อน

## Heading & semantic (มีผลทั้ง SEO และ a11y)

- `<h1>` **หน้าละ 1 ตัวเท่านั้น** (ปกติคือชื่อเรา ใน Hero)
- ทุก section ใช้ `<h2>` แล้วไล่ลงเป็น `<h3>` — ห้ามข้ามระดับเพื่อความสวย (ใช้ class คุมขนาดแทน)
- ใช้ landmark: `<header>`, `<nav>`, `<main>`, `<section aria-labelledby>`, `<footer>`
- ลิงก์ต้องมีข้อความที่สื่อความ — ห้าม "คลิกที่นี่" / "อ่านต่อ" ลอยๆ (ใส่ sr-only เพิ่มถ้าดีไซน์บังคับ)

## ห้าม

- ❌ ปล่อย title/description default ของ create-next-app
- ❌ hardcode metadata เป็นภาษาเดียว
- ❌ ลืม `metadataBase` (OG image จะไม่ขึ้นเวลาแชร์)
- ❌ canonical ชี้ผิด locale
- ❌ ใส่ `<h1>` หลายตัวในหน้าเดียว
- ❌ ใส่ JSON-LD ที่ข้อมูลไม่ตรงกับที่แสดงบนหน้า
