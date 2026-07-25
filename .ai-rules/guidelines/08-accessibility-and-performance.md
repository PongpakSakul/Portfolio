# 08. Accessibility & Performance

## Accessibility — ข้อบังคับ

### Semantic structure

```tsx
<body>
  <SkipToContent />                          {/* ลิงก์แรกของหน้า */}
  <header><Nav /></header>
  <main id="main">                           {/* target ของ skip link */}
    <section id="hero" aria-labelledby="hero-heading">
      <h1 id="hero-heading">...</h1>
    </section>
    <section id="projects" aria-labelledby="projects-heading">
      <h2 id="projects-heading">...</h2>
    </section>
  </main>
  <footer>...</footer>
</body>
```

- `<h1>` หน้าละ 1 ตัว, heading ไล่ระดับไม่ข้าม (h1 → h2 → h3)
- ทุก `<section>` ที่เป็น landmark ต้องมีชื่อ (`aria-labelledby` ชี้ไปที่ heading)
- ใช้ `<button>` สำหรับการกระทำ, `<a>`/`<Link>` สำหรับการไปที่อื่น — **ห้ามสลับ**
- `<div onClick>` ไม่มีสิทธิ์อยู่ในโปรเจกต์นี้

### Keyboard & focus

- ทุก interactive element เข้าถึงด้วย Tab ได้ ตามลำดับที่เห็นบนจอ
- **ห้ามลบ focus ring** (`outline-none` เดี่ยวๆ) — ถ้าจะเปลี่ยนหน้าตาให้ใช้ `focus-visible:` แทน:
  ```
  focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent
  ```
- `MobileNav` ที่เปิดเป็น overlay ต้อง: ปิดด้วย `Esc`, คืน focus ให้ปุ่มที่เปิด, กัน focus หลุดออกนอก, ใส่ `aria-expanded` / `aria-controls` ที่ปุ่ม
- ห้าม `tabIndex` > 0

### Labels & alt text

- ปุ่มที่มีแต่ไอคอน (theme toggle, hamburger, social) → ต้องมี `aria-label` จาก `dict.a11y.*`
- ไอคอนตกแต่ง → `aria-hidden="true"`
- input ทุกตัวต้องมี `<label htmlFor>` ผูกกับ `id` จริง (placeholder ไม่ใช่ label)
- `alt` บรรยายเนื้อหาของรูป ไม่ต้องขึ้นต้นว่า "รูปภาพของ"; รูปตกแต่งใช้ `alt=""`
- ข้อความสถานะที่เปลี่ยนแบบ dynamic (ผลส่งฟอร์ม) ต้องอยู่ใน `role="status"` (ข้อมูล) หรือ `role="alert"` (error)

### Color & motion

- Contrast ต้องผ่าน **WCAG AA**: ข้อความปกติ ≥ 4.5:1, ข้อความใหญ่/ไอคอน ≥ 3:1 — **เช็คทั้ง light และ dark**
- ห้ามสื่อความหมายด้วยสีเพียงอย่างเดียว (error ต้องมีข้อความ ไม่ใช่แค่ขอบแดง)
- ทุก animation ต้องเคารพ `prefers-reduced-motion`:
  ```tsx
  className="transition-transform motion-reduce:transition-none motion-safe:hover:-translate-y-1"
  ```
  หรือใน CSS:
  ```css
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
  }
  ```
- ห้าม auto-play carousel / parallax หนักๆ ที่หยุดไม่ได้

> **หมายเหตุ:** ทำตามข้อพวกนี้แล้วยัง **ไม่เท่ากับ** WCAG compliant เต็มรูปแบบ — การยืนยันจริงต้องทดสอบด้วย screen reader และให้ผู้เชี่ยวชาญ a11y ตรวจ

---

## Performance

### รูปภาพ

- ใช้ `next/image` ทุกใบ — ห้าม `<img>` ดิบ
- ต้องมี `width` / `height` (หรือ `fill` + parent ที่มีขนาด) เพื่อกัน CLS
- `priority` **เฉพาะรูปที่เป็น LCP** (รูปโปรไฟล์ใน hero) — ใส่เกิน 1-2 ใบทำให้ช้าลง
- รูปที่ไม่อยู่หน้าจอแรกปล่อยให้ lazy (default)
- ใส่ `sizes` เมื่อรูปเป็น responsive:
  ```tsx
  <Image src={project.cover.src} alt={pick(project.cover.alt, locale)}
         width={1280} height={800} sizes="(max-width: 768px) 100vw, 33vw" />
  ```
- ไฟล์ต้นทาง: ใช้ `.webp`/`.avif`, กว้างไม่เกิน 2x ขนาดที่แสดงจริง, การ์ดโปรเจกต์ควร ≤ 200KB/ใบ
- รูปจากโดเมนภายนอกต้องเพิ่มใน `images.remotePatterns` ใน `next.config.ts` (ระบุ host ให้แคบ ห้ามใช้ wildcard กว้าง)

### Font

- ใช้ `next/font` (มีอยู่แล้ว: Geist / Geist Mono) — ห้ามลิงก์ Google Fonts ผ่าน `<link>`
- ถ้าเพิ่มฟอนต์ไทย ให้โหลดผ่าน `next/font/google` (เช่น `IBM_Plex_Sans_Thai`) + `subsets: ['thai', 'latin']` + `display: 'swap'`
- น้ำหนักฟอนต์โหลดเท่าที่ใช้จริง (ปกติ 400 / 600 / 700 พอ)
- ตั้งค่าผ่าน CSS variable แล้วผูกกับ `--font-sans` ใน `@theme` — ห้ามตั้ง `font-family` ทับใน `body`

### JavaScript

- Server Component เป็น default = JS ไป client น้อย (นี่คือวิธีเพิ่ม performance ที่ได้ผลที่สุดในโปรเจกต์นี้)
- client island ต้องเล็ก: theme toggle, locale toggle, mobile nav, contact form, scroll-to-top — เท่านี้
- lib ที่หนัก (animation, chart, icon set ทั้งชุด) → `next/dynamic` + `ssr: false` เฉพาะที่จำเป็น และต้องถามก่อนเพิ่ม
- ห้าม import ทั้ง library เพื่อใช้ฟังก์ชันเดียว (`import * as _ from 'lodash'`)
- ห้ามใส่ analytics / third-party script ที่บล็อก render — ถ้ามีให้ใช้ `next/script` กับ `strategy="afterInteractive"`

### Rendering

- ทุกหน้าควรเป็น **static** (มี `generateStaticParams`, ไม่มี dynamic data) — พอร์ตฟอลิโอไม่ต้อง SSR ต่อ request
- ห้ามใช้ `cookies()` / `headers()` ใน page component เพราะจะทำให้ทั้ง route กลายเป็น dynamic (theme/locale จัดการที่ middleware + inline script แล้ว)
- ห้ามใส่ `export const dynamic = 'force-dynamic'` ถ้าไม่มีเหตุผลเขียนกำกับ

### เป้าหมายที่ต้องผ่าน (วัดด้วย Lighthouse mobile บน production build)

| ตัวชี้วัด | เป้า |
|---|---|
| Performance | ≥ 95 |
| Accessibility | 100 |
| Best Practices / SEO | ≥ 95 |
| LCP | < 2.0s |
| CLS | < 0.05 |
| First-load JS ของหน้าแรก | < 120 KB gzip |

## Checklist ก่อนบอกว่างานเสร็จ

- [ ] `npx tsc --noEmit` ผ่าน
- [ ] `npm run lint` ผ่าน (ไม่มี warning ค้าง)
- [ ] `npm run build` ผ่าน + ดู bundle size ที่ output ว่าไม่พุ่ง
- [ ] Tab ไล่ทั้งหน้าได้ครบ เห็น focus ring ทุกจุด
- [ ] สลับ dark/light แล้วไม่มี flash และอ่านออกทุกข้อความ
- [ ] สลับ th/en แล้วอยู่หน้าเดิม ข้อความเปลี่ยนครบ ไม่มีข้อความค้างภาษาเดียว
- [ ] ย่อจอเหลือ 360px ไม่มี horizontal scroll / ข้อความล้น
- [ ] รูปทุกใบมี alt และไม่กระตุกตอนโหลด
