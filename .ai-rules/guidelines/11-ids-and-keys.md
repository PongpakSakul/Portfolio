# 11. HTML `id` & React `key`

> **2 เรื่องที่คนละความหมาย:**
> 1. **HTML `id`** — attribute บน DOM (`<section id="projects">`)
> 2. **Data `id` / `slug`** — field บน object ที่ใช้เป็น React `key`

---

## ส่วน 1: HTML `id`

ในเว็บพอร์ตฟอลิโอ `id` มี 3 หน้าที่เท่านั้น — ถ้าไม่เข้าข่ายให้ **ไม่ใส่**

| ใช้กรณี | ตัวอย่าง |
|---|---|
| **Anchor navigation** (nav กระโดดไป section) | `<section id="projects">` + `<a href="#projects">` |
| **ผูก label / error กับ input** | `<label htmlFor="contact-email">` + `<input id="contact-email" aria-describedby="contact-email-error">` |
| **`aria-labelledby` / `aria-controls`** | `<section aria-labelledby="about-heading">` + `<h2 id="about-heading">` |

### Rule 1.1 — unique ทั้งหน้า

HTML spec: `id` ซ้ำในหน้าเดียวถือว่าผิด และทำให้ `htmlFor` / `aria-labelledby` / anchor ชี้ผิดตัว

### Rule 1.2 — Naming: kebab-case + ขอบเขตชัด

```
<section>-<element>-<purpose>
```

| ประเภท | รูปแบบ | ตัวอย่าง |
|---|---|---|
| Section anchor | ชื่อ section สั้นๆ (ตรงกับ nav) | `hero`, `about`, `projects`, `experience`, `contact` |
| Heading ของ section | `<section>-heading` | `about-heading`, `projects-heading` |
| Form field | `<form>-<field>` | `contact-name`, `contact-email`, `contact-message` |
| Error message | `<form>-<field>-error` | `contact-email-error` |
| Landmark | ชื่อคงที่ | `main` (target ของ skip link) |

### Rule 1.3 — Anti-patterns

| ❌ ห้าม | เหตุผล | ✅ ใช้แทน |
|---|---|---|
| `id="contactName"` (camelCase) | ไม่ใช่ convention ของ HTML | `id="contact-name"` |
| `id="section1"`, `id="btn"` | กำกวม + ชนง่าย | ชื่อที่สื่อความ |
| `id={t('nav.projects')}` หรือ `id="ผลงาน"` | เปลี่ยนตามภาษา → anchor พัง | `id="projects"` (อังกฤษคงที่ทั้ง 2 locale) |
| `id` ที่ไม่มีใครอ้างถึง | dead attribute | ลบทิ้ง |
| ใส่ `id` บน component ที่ render ใน `.map()` | ซ้ำทันที | ไม่ใส่ หรือประกอบจาก `slug` |

### Rule 1.4 — `id` ต้องไม่ขึ้นกับภาษา

เว็บนี้มี 2 locale ที่ path ต่างกัน (`/th`, `/en`) แต่ **anchor ต้องเหมือนกันทั้งคู่** — `/th#projects` และ `/en#projects` ต้องใช้งานได้เหมือนกัน ดังนั้น `id` ใช้ภาษาอังกฤษคงที่เสมอ ส่วนข้อความในลิงก์มาจาก dictionary

```tsx
// ✅
<a href="#projects">{dict.nav.projects}</a>
...
<section id="projects" aria-labelledby="projects-heading">
  <h2 id="projects-heading">{dict.projects.heading}</h2>
</section>
```

### Rule 1.5 — Anchor ต้องเลื่อนสวยและไม่ทับ header

ใช้ `scroll-mt-*` ที่ section (header sticky) + `scroll-smooth` ที่ `html` พร้อมเคารพ reduced motion

```tsx
<section id="projects" className="scroll-mt-24">
```

---

## ส่วน 2: React `key` / data id

### Rule 2.1 — key ต้อง stable + unique

```tsx
// ❌ index — พังเมื่อ filter/sort/reorder (state ของ item สลับกัน)
{projects.map((project, i) => <ProjectCard key={i} project={project} />)}

// ✅ slug จาก content — stable ตลอดอายุโปรเจกต์
{projects.map((project) => <ProjectCard key={project.slug} project={project} />)}
```

### Rule 2.2 — ลำดับการเลือก key source

| ลำดับ | Source | ใช้เมื่อ |
|---|---|---|
| 1 | `slug` / `id` ที่ประกาศไว้ใน content type | ค่าเริ่มต้นของโปรเจกต์นี้ — ใช้ตัวนี้ |
| 2 | natural unique key จาก domain | `experience.company + startDate` (ถ้าไม่มี id) |
| 3 | composite key ที่ deterministic | `` `${group.id}-${item}` `` สำหรับ skill tag |
| 4 | index | ทางสุดท้าย — เฉพาะ list static ที่ไม่มี state และไม่มีทางเรียงใหม่ (เช่น ย่อหน้าใน `description`) |

### Rule 2.3 — ห้ามสร้าง key ตอน render

```tsx
// ❌ re-mount ทุก render → animation กระตุก, focus หลุด
key={crypto.randomUUID()}
key={Math.random()}
key={Date.now()}
```

### Rule 2.4 — id ต้องอยู่ใน type

ทุก content item ต้องมี `slug` หรือ `id` ประกาศใน `src/types/content.ts` (ดู [06](./06-content-model.md)) — ไม่ใช่ยัดเพิ่มตอน map แล้ว cast `as any`

```ts
// ✅
export interface ExperienceItem { id: string; /* ... */ }
```

### Rule 2.5 — `slug` เป็น key วันนี้ และเป็น route วันหน้า

ตอนนี้ `Project.slug` ใช้เป็น React key ของการ์ดผลงาน และถ้าเพิ่มหน้า detail ในอนาคตจะกลายเป็น URL `/[locale]/projects/[slug]` + ค่าใน `generateStaticParams`
ดังนั้นตั้งกฎไว้ตั้งแต่ตอนนี้:
- ต้องเป็น **kebab-case, ASCII, ไม่มีช่องว่าง** (`inventory-dashboard`)
- **ห้ามเปลี่ยนหลัง deploy** (ลิงก์เก่าจะตาย) — ถ้าต้องเปลี่ยนจริงให้ทำ redirect ใน `next.config.ts`
- ต้อง unique — ถ้าเผลอซ้ำ `generateStaticParams` จะสร้าง route ทับกัน

---

## Quick checklist

ก่อน commit element ที่มี `id`:
- [ ] kebab-case
- [ ] มีคนอ้างถึงจริง (anchor / `htmlFor` / `aria-*`) ไม่ใช่ใส่เผื่อไว้
- [ ] unique ในหน้านั้น (grep ก่อน)
- [ ] เป็นภาษาอังกฤษคงที่ ไม่ขึ้นกับ locale
- [ ] section ที่เป็น anchor มี `scroll-mt-*`

ก่อน commit data:
- [ ] มี `slug` หรือ `id` ใน type
- [ ] `key` ไม่ใช่ index (ยกเว้นเข้าเงื่อนไข Rule 2.2 ลำดับ 4)
- [ ] ไม่มี `Math.random()` / `Date.now()` / `randomUUID()` ใน key
- [ ] `slug` ไม่ซ้ำและเป็น kebab-case ASCII
