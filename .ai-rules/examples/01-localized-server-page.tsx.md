# Example: Localized Server Page

`page.tsx` ที่ดี = บาง, ไม่มี `'use client'`, ไม่มี UI จริง — แค่ดึง dictionary/content แล้วส่งลง section

ขนาดควรอยู่ < 100 บรรทัด

```tsx
// src/app/[locale]/page.tsx

// 1. Next
import type { Metadata } from 'next';

// 2. absolute imports
import { getDictionary } from '@/i18n/getDictionary';
import { LOCALES, type Locale } from '@/i18n/config';
import { SITE } from '@/lib/site';
import { profile } from '@/content/profile';
import { pick } from '@/content/helpers';
import HeroSection from '@/features/hero/HeroSection';
import AboutSection from '@/features/about/AboutSection';
import ProjectsSection from '@/features/projects/ProjectsSection';
import ExperienceSection from '@/features/experience/ExperienceSection';
import ContactSection from '@/features/contact/ContactSection';

interface HomePageProps {
  // Next 16: params เป็น Promise — ต้อง await
  params: Promise<{ locale: Locale }>;
}

// static ทั้ง 2 ภาษา
export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: HomePageProps): Promise<Metadata> {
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
      siteName: SITE.name,
      locale: locale === 'th' ? 'th_TH' : 'en_US',
    },
    twitter: { card: 'summary_large_image' },
  };
}

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;
  const dict = await getDictionary(locale);

  // JSON-LD: ข้อมูลของเราเอง ไม่มี user input
  const personSchema = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: pick(profile.name, locale),
    jobTitle: pick(profile.headline, locale),
    url: `${SITE.url}/${locale}`,
    sameAs: profile.socials.map((social) => social.href),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
      />

      {/* ส่งแค่ slice ของ dictionary ที่ section นั้นใช้ */}
      <HeroSection locale={locale} dict={dict.hero} />
      <AboutSection locale={locale} dict={dict.about} />
      <ProjectsSection locale={locale} dict={dict.projects} />
      <ExperienceSection locale={locale} dict={dict.experience} />
      <ContactSection dict={dict.contact} />
    </>
  );
}
```

## จุดที่ต้องสังเกต

| ทำ | เพราะ |
|---|---|
| `await params` | Next 16 ให้ `params` เป็น Promise |
| `generateStaticParams` | ทำให้ทั้ง 2 locale เป็น static ตอน build |
| ส่ง `dict.hero` ไม่ใช่ `dict` | section ใช้อะไรชัดเจน + ถ้าเป็น client island จะไม่ลากทั้งก้อนลง bundle |
| ไม่มี `'use client'` | หน้านี้เป็น Server Component ล้วน — JS ที่ส่งไป client เกือบเป็นศูนย์ |
| section ไม่รับ `projects` เป็น prop | `ProjectsSection` ไป import จาก `@/content/projects` เอง (ดู [05-components](../guidelines/05-components.md#5-component-ต้องไม่ไปดึง-content-เอง-ถ้าไม่ใช่-section)) |

## ❌ สิ่งที่ห้ามทำในไฟล์นี้

```tsx
// ❌ ใส่ 'use client' ที่ page — ทำให้ทั้ง tree เป็น client
'use client';

// ❌ ใช้ params โดยไม่ await
export default function HomePage({ params }: { params: { locale: Locale } }) {
  const dict = await getDictionary(params.locale);   // พัง

// ❌ hardcode metadata ภาษาเดียว
export const metadata = { title: 'พอร์ตโฟลิโอของผม' };

// ❌ เขียน JSX ของ UI จริงในนี้
return <section className="..."><h1>...</h1>{/* 200 บรรทัด */}</section>;
```
