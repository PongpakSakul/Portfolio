# Examples

ตัวอย่าง pattern ของโปรเจกต์นี้ — ใช้เป็น reference เวลาสร้างไฟล์ใหม่

| ไฟล์ | แสดง pattern |
|---|---|
| [01-localized-server-page.tsx.md](./01-localized-server-page.tsx.md) | Server Component page + dictionary + metadata + generateStaticParams |
| [02-client-island-toggle.tsx.md](./02-client-island-toggle.tsx.md) | client island ขนาดเล็ก: theme toggle (กัน flash) |
| [03-content-data.ts.md](./03-content-data.ts.md) | typed content + `Localized<T>` + helper |
| [04-contact-server-action.ts.md](./04-contact-server-action.ts.md) | Server Action: validate → rate limit → ส่งอีเมล |
| [05-section-component.tsx.md](./05-section-component.tsx.md) | section component + anchor id + a11y + next/image |

> ทุกไฟล์ลงท้าย `.md` เพื่อไม่ให้ TypeScript คอมไพล์ — copy code ออกไปใช้
> ถ้า pattern จริงในโปรเจกต์เปลี่ยน **ต้องอัปเดตไฟล์ในโฟลเดอร์นี้ด้วย** ไม่ปล่อยให้ตัวอย่างล้าสมัย
