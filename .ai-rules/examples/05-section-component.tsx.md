# Example: Section Component

section = Server Component, ดึง content เองได้, มี anchor id, มี heading ผูก `aria-labelledby`
ขนาดควรอยู่ < 150 บรรทัด (hard limit 250)

```tsx
// src/features/projects/ProjectsSection.tsx

import Link from 'next/link';
import { Container } from '@/components/ui/Container';
import { projects } from '@/content/projects';
import { getFeaturedProjects } from '@/content/helpers';
import type { Locale } from '@/i18n/config';
import type { Dictionary } from '@/i18n/dictionaries/th';
import { ProjectCard } from './components/ProjectCard';

const FEATURED_LIMIT = 3;

interface ProjectsSectionProps {
  locale: Locale;
  dict: Dictionary['projects'];
}

export default function ProjectsSection({ locale, dict }: ProjectsSectionProps) {
  const featured = getFeaturedProjects(projects, FEATURED_LIMIT);

  return (
    <section
      id="projects"                          // anchor: ตรงกับ href="#projects" ใน nav, คงที่ทั้ง 2 ภาษา
      aria-labelledby="projects-heading"
      className="scroll-mt-24 py-20 md:py-28"
    >
      <Container>
        <div className="flex items-end justify-between gap-4">
          <h2 id="projects-heading" className="text-2xl font-semibold md:text-3xl">
            {dict.heading}
          </h2>

          <Link
            href={`/${locale}/projects`}
            className="text-sm text-muted transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {dict.viewAll}
          </Link>
        </div>

        <p className="mt-3 max-w-2xl text-muted">{dict.intro}</p>

        {featured.length === 0 ? (
          <p className="mt-10 text-muted">{dict.empty}</p>
        ) : (
          <ul className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featured.map((project, index) => (
              <li key={project.slug}>
                <ProjectCard
                  project={project}
                  locale={locale}
                  labels={dict.card}
                  // รูปแรกอยู่ใกล้ viewport บน mobile — ช่วย LCP; ที่เหลือ lazy ตาม default
                  priority={index === 0}
                />
              </li>
            ))}
          </ul>
        )}
      </Container>
    </section>
  );
}
```

## Sub-component — รับ props เท่านั้น

```tsx
// src/features/projects/components/ProjectCard.tsx

import Image from 'next/image';
import Link from 'next/link';
import { Badge } from '@/components/ui/Badge';
import { pick } from '@/content/helpers';
import type { Locale } from '@/i18n/config';
import type { Project } from '@/types/content';

interface ProjectCardProps {
  project: Project;
  locale: Locale;
  labels: { viewDemo: string; viewCode: string; readMore: string };
  priority?: boolean;
}

export function ProjectCard({ project, locale, labels, priority = false }: ProjectCardProps) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-card border border-border bg-surface">
      <Image
        src={project.cover.src}
        alt={pick(project.cover.alt, locale)}
        width={project.cover.width}
        height={project.cover.height}
        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
        priority={priority}
        className="aspect-[16/10] w-full object-cover"
      />

      <div className="flex flex-1 flex-col gap-3 p-5">
        <h3 className="text-lg font-semibold">{project.title}</h3>
        <p className="flex-1 text-sm text-muted">{pick(project.summary, locale)}</p>

        <ul className="flex flex-wrap gap-2" aria-label={project.title}>
          {project.tech.map((tech) => (
            <li key={tech}>
              <Badge>{tech}</Badge>
            </li>
          ))}
        </ul>

        {/* ยังไม่มีหน้า detail — ลิงก์ออกไป demo/repo โดยตรง
            ลิงก์ไอคอน + ข้อความสั้น ต้องมี aria-label ที่ระบุชื่อโปรเจกต์ */}
        {project.links?.demo && (
          <a
            href={project.links.demo}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={interpolate(labels.openDemo, { name: project.title })}
            className="text-sm font-medium text-accent"
          >
            {labels.viewDemo}
          </a>
        )}
      </div>
    </article>
  );
}
```

## จุดที่ต้องสังเกต

| ทำ | เพราะ |
|---|---|
| `id="projects"` + `aria-labelledby="projects-heading"` | anchor nav + landmark ที่มีชื่อ |
| `scroll-mt-24` | header sticky ไม่ทับหัวข้อเวลากด anchor |
| section import content เอง, card รับ props | card reuse ได้ทั้งหน้าแรกและหน้า list |
| `<ul>` / `<li>` ครอบการ์ด | เป็นรายการจริง — screen reader บอกจำนวนได้ |
| `key={project.slug}` | stable แม้ filter/sort |
| `priority` แค่ใบแรก | ใส่หลายใบจะแย่งแบนด์วิดท์ทำให้ LCP ช้าลง |
| `sizes` ครบ breakpoint | Next เลือกไฟล์ขนาดเหมาะสม |
| `sr-only` ต่อท้ายข้อความลิงก์ | เลี่ยงลิงก์ "อ่านต่อ" ลอยๆ ที่ไม่รู้ว่าอ่านต่อของอะไร |
| ไม่มี `'use client'` | ไม่มี state/event → ไม่ต้องส่ง JS ไป client เลย |
| `FEATURED_LIMIT` เป็น const | ไม่มี magic number |

## ❌ ห้าม

```tsx
// ❌ ข้อความ hardcode
<h2>ผลงานที่เลือกมา</h2>

// ❌ สีดิบ / hex
<article className="bg-white dark:bg-gray-900">

// ❌ img ดิบ
<img src={project.cover.src} />

// ❌ key = index
{featured.map((p, i) => <li key={i}>...)}

// ❌ ข้าม heading level (h2 → h4 เพราะอยากให้ตัวเล็ก) — ใช้ class คุมขนาดแทน
<h4 id="projects-heading">

// ❌ ใส่ 'use client' เพราะ card มีปุ่ม copy link — แยกปุ่มเป็น island แทน
```
