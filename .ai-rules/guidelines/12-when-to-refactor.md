# 12. When to Refactor / Split Files

## Trigger — เจอข้อไหนให้หยุดเขียนแล้วแยกก่อน

| # | Trigger | ทำอะไร |
|---|---|---|
| 1 | ไฟล์เกิน hard limit ใน [02](./02-conventions.md#file-size-limits) | แยกตาม order ด้านล่าง |
| 2 | `page.tsx` เริ่มมี JSX ของ UI จริง | ย้ายเป็น `features/<section>/<Section>Section.tsx` |
| 3 | JSX ของ component เดียวยาวเกิน 120 บรรทัด | แยก sub-component ตามบล็อกที่อิสระ |
| 4 | เห็น pattern ซ้ำ **3 รอบ** | extract util / component (rule of three) |
| 5 | class list ชุดเดียวถูกก็อปไป 3 ที่ | ทำเป็น ui primitive หรือ variant |
| 6 | `'use client'` อยู่ในไฟล์ที่มี static content > 30 บรรทัด | แยก client island ออกมาเป็น leaf |
| 7 | inline arrow ใน JSX prop เกิน 3 บรรทัด | extract `handle*` |
| 8 | `useState` เกิน 6 ตัว หรือ `useEffect` เกิน 3 ตัวใน component เดียว | รวมเป็น custom hook / discriminated union state |
| 9 | รายการเนื้อหา ≥ 3 item hardcode ใน JSX | ย้ายไป `src/content/` |
| 10 | ข้อความ UI hardcode ใน JSX | ย้ายไป `src/i18n/dictionaries/` |

## Order การแยก — จากเสี่ยงน้อย → เสี่ยงมาก

1. **Content / dictionary** (เสี่ยงต่ำสุด) — ย้ายข้อความและข้อมูลออกจาก JSX ก่อนเสมอ
2. **Pure utils** — `format*`, `pick`, `sort*` → `src/utils/` หรือ `src/content/helpers.ts`
3. **ui primitive** — `Container`, `Section`, `Button`, `Card` → `components/ui/`
4. **Sub-components ภายใน feature** — `ProjectCard`, `TimelineItem` (รับ props เท่านั้น)
5. **Client island** — ตัดส่วน interactive ออกจาก server component
6. **Custom hooks** (เสี่ยงสุด — ระวัง dep array) — กลุ่ม state + effect ที่ทำงานร่วมกัน

### หลักปฏิบัติ

- แยกทีละ step แล้วรัน `npx tsc --noEmit` ทุกครั้ง
- ปิดท้ายด้วย `npm run lint` + `npm run build`
- อย่ารวมหลาย step ในคอมมิตเดียว
- หลังแยก client island เสร็จ ต้องเช็คว่า **ไม่มี prop ที่ไม่ serializable** ถูกส่งข้าม boundary

## Prop drilling — เมื่อไรถือว่าเยอะเกิน

```tsx
// ❌ ส่ง 12 props ทะลุ 4 ชั้น
<ProjectsSection locale={locale} dict={dict} projects={projects} limit={3} ... />

// ✅ section ดึง content เอง + รับแค่ locale กับ text slice ที่ต้องใช้
<ProjectsSection locale={locale} dict={dict.projects} />
```

- ส่งได้ถึง ~6 props / ลึกไม่เกิน 3 ชั้น
- เกินนั้น: ให้ section ไปดึง content เอง (Server Component ทำได้ฟรี) หรือรวม props เป็น object เดียวที่มี type ชัด
- **ห้าม** สร้าง context เพื่อแก้ prop drilling ใน server tree — context ใช้ได้แค่ฝั่ง client

## สิ่งที่ **ไม่** ต้อง refactor

- component < 120 บรรทัดที่อ่านง่าย แม้จะมีหลาย prop
- code ที่ซ้ำแค่ 2 รอบ (รอครบ 3)
- `content/*.ts` และ `dictionaries/*.ts` ที่ยาวมาก — เป็น data ไม่ใช่ logic
- `useEffect` ที่มีเหตุผลชัดและมี comment กำกับ
- helper 3 บรรทัดที่ใช้ที่เดียว — ไม่ต้องย้ายออกไฟล์

## Anti-patterns ที่ต้องไม่ทำในโปรเจกต์นี้

1. **ใส่ `'use client'` ที่ `app/layout.tsx` หรือ section ทั้งก้อน** — ทำลายข้อดีทั้งหมดของ App Router
2. **สร้าง component ซ้ำเพราะไม่ได้เช็ค `components/ui/`** — เช็คตาราง [05](./05-components.md) ก่อนทุกครั้ง
3. **แก้ token ใน `globals.css` เพื่อให้หน้าเดียวสวย** — token เป็นของทั้งเว็บ ถ้าต้องการค่าเฉพาะให้เพิ่ม variant
4. **ปิด strict / เพิ่ม eslint-disable ทั้งไฟล์** เพื่อให้ build ผ่าน
5. **ย้าย logic ไป client เพราะเขียนฝั่ง server ไม่ผ่าน** — อ่านข้อจำกัดใน [01](./01-project-structure.md) ก่อน

---

## Workflow กัน "ทำแล้วหาย"

1. **Commit หลังจบทุก phase** ของ refactor — ถ้าถูก revert ยังกู้จาก git ได้
   ```bash
   git add src/
   git commit -m "refactor(projects): extract ProjectCard and move copy to dictionary"
   ```
2. **1 phase = 1 commit** — phase หลังพังจะ revert แค่ตัวเดียว
3. **ก่อน rewrite ไฟล์ใหญ่** ให้เช็คก่อนว่ามีของที่ extract ไปแล้วอยู่ไหม (`components/ui/`, `content/`, `i18n/dictionaries/`) — **ห้าม inline กลับ**
4. **AI ทุกตัวต้องอ่าน [.ai-rules/](../README.md) ก่อนแก้** — การ rewrite ไฟล์ทั้งก้อนโดยไม่อ่าน guideline คือสาเหตุหลักที่งาน refactor หาย
5. ถ้าเจอไฟล์ที่ใหญ่เกินคาด ให้ดู history ก่อนเริ่ม
   ```bash
   git log --oneline --follow src/features/<f>/<File>.tsx
   ```
   ถ้าเคยมี commit "extract"/"refactor" แต่โค้ดกลับมา inline = เคยถูก revert

## Definition of done (ทุกงาน)

- [ ] `npx tsc --noEmit` ผ่าน
- [ ] `npm run lint` ผ่าน
- [ ] `npm run build` ผ่าน
- [ ] ไม่มีข้อความ hardcode / สี hardcode เพิ่มเข้ามา
- [ ] ทุกไฟล์ที่แก้ยังอยู่ใน limit ของ [02](./02-conventions.md#file-size-limits)
- [ ] ถ้าเพิ่ม component ใหม่ → อัปเดตตารางใน [05](./05-components.md)
- [ ] ถ้าเพิ่ม key ใหม่ → มีทั้ง `th.ts` และ `en.ts`
- [ ] ถ้าเพิ่ม route ใหม่ → มี metadata + `generateStaticParams` + เข้า `sitemap.ts`
