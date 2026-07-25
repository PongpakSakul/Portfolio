# 09. Contact Form & Email

> เว็บนี้มี form เดียว: **contact form ที่ส่งอีเมลจริง**
> รูปแบบ: `<form action={serverAction}>` + `useActionState` — **ไม่มี** API client, ไม่มี form library, ไม่มี fetch จาก client

## สถาปัตยกรรม

```
features/contact/
├── ContactSection.tsx        # Server Component — heading + ประกอบฟอร์ม
├── components/
│   └── ContactForm.tsx       # 'use client' — useActionState + แสดง error/สถานะ
├── actions.ts                # 'use server' — validate → rate limit → ส่งเมล
├── schema.ts                 # zod schema + type (แชร์ได้ทั้ง client/server)
└── types.ts                  # ContactFormState
src/lib/
├── env.ts                    # validate env ฝั่ง server
├── mailer.ts                 # wrapper ของผู้ให้บริการอีเมล (server-only)
└── rateLimit.ts              # จำกัดจำนวนครั้งต่อ IP
```

## Dependency ที่ต้องเพิ่ม (ยังไม่ได้ติดตั้ง — ต้องขออนุมัติก่อนติดตั้ง)

| Package | ใช้ทำอะไร | หมายเหตุ |
|---|---|---|
| `zod` | validate input ทั้ง client hint + server | จำเป็น |
| `resend` | ส่งอีเมล (แนะนำ: SDK เล็ก, ใช้กับ Server Action ได้ตรงๆ) | หรือ `nodemailer` ถ้าจะใช้ SMTP ของตัวเอง |

ติดตั้งแบบ pin exact: `npm i -E zod resend`

## Environment variables

```bash
# .env.example  (commit ได้ — ค่าว่าง)
NEXT_PUBLIC_SITE_URL=
RESEND_API_KEY=
CONTACT_TO_EMAIL=
CONTACT_FROM_EMAIL=
```

```ts
// src/lib/env.ts — validate ตอน import (fail fast ตอน build/boot)
import { z } from 'zod';

const serverEnvSchema = z.object({
  RESEND_API_KEY: z.string().min(1),
  CONTACT_TO_EMAIL: z.string().email(),
  CONTACT_FROM_EMAIL: z.string().email(),
});

export const serverEnv = serverEnvSchema.parse(process.env);
```

**กฎเหล็กเรื่อง secret:**
- ❌ ห้ามใส่ API key ใน `NEXT_PUBLIC_*`
- ❌ ห้าม import `@/lib/env` หรือ `@/lib/mailer` เข้า client component (จะหลุดเข้า bundle)
- ❌ ห้าม `console.log(serverEnv)` หรือ log ค่า key แม้บางส่วน
- ✅ `.env.local` ต้องอยู่ใน `.gitignore` (เช็คก่อน commit ทุกครั้ง)

## Schema

```ts
// features/contact/schema.ts
import { z } from 'zod';

export const MAX_MESSAGE_LENGTH = 2000;

export const contactSchema = z.object({
  name: z.string().trim().min(1).max(80),
  email: z.string().trim().email().max(160),
  message: z.string().trim().min(10).max(MAX_MESSAGE_LENGTH),
  // honeypot: bot มักกรอก field ที่ซ่อนไว้ — ต้องว่างเสมอ
  company: z.string().max(0).optional(),
});

export type ContactInput = z.infer<typeof contactSchema>;
```

> ข้อความ error **ไม่อยู่ใน schema** — schema คืน error code/field แล้วให้ UI map เป็นข้อความจาก dictionary ตาม locale

## Server Action

```ts
// features/contact/actions.ts
'use server';

import { headers } from 'next/headers';
import { contactSchema } from './schema';
import { sendContactEmail } from '@/lib/mailer';
import { checkRateLimit } from '@/lib/rateLimit';
import type { ContactFormState } from './types';

export async function submitContact(
  _prev: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  // 1. honeypot + validate
  const parsed = contactSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    message: formData.get('message'),
    company: formData.get('company'),
  });

  if (!parsed.success) {
    return {
      status: 'invalid',
      fieldErrors: parsed.error.flatten().fieldErrors,   // ส่ง field + code ไม่ส่งข้อความดิบ
    };
  }

  // 2. rate limit ต่อ IP (กัน spam / abuse ค่าส่งเมล)
  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  if (!checkRateLimit(ip)) return { status: 'rateLimited' };

  // 3. ส่งเมล — ข้อความ error จริงไม่ส่งกลับไปที่ client
  try {
    await sendContactEmail(parsed.data);
    return { status: 'success' };
  } catch (error) {
    console.error('[contact] send failed', error);   // log ฝั่ง server เท่านั้น
    return { status: 'error' };
  }
}
```

### กฎของ Server Action

1. ไฟล์ที่มี action ต้องขึ้นต้นด้วย `'use server'`
2. **Validate ทุก field ฝั่ง server เสมอ** — ถือว่า input จาก client ไม่น่าเชื่อถือ 100%
3. return **discriminated union** ไม่ throw ข้าม boundary
4. **ห้าม** ส่ง error message ของ library / stack trace / ค่า env กลับไปที่ client
5. ห้ามยัด logic ส่งเมลลงในไฟล์ action — เรียกผ่าน `@/lib/mailer`
6. ลำดับต้องเป็น validate → rate limit → side effect (ดู [10](./10-function-and-conditionals.md#rule-22--validation-chain-pattern))

## State type + client form

```ts
// features/contact/types.ts
export type ContactFormState =
  | { status: 'idle' }
  | { status: 'invalid'; fieldErrors: Partial<Record<'name' | 'email' | 'message', string[]>> }
  | { status: 'rateLimited' }
  | { status: 'success' }
  | { status: 'error' };
```

```tsx
// features/contact/components/ContactForm.tsx
'use client';

import { useActionState } from 'react';
import { submitContact } from '../actions';
import type { ContactFormState } from '../types';

interface ContactFormProps {
  labels: {
    name: string; email: string; message: string; submit: string; submitting: string;
    success: string; error: string; rateLimited: string; required: string; invalidEmail: string;
  };
}

const INITIAL: ContactFormState = { status: 'idle' };

export function ContactForm({ labels }: ContactFormProps) {
  const [state, formAction, isPending] = useActionState(submitContact, INITIAL);
  const fieldErrors = state.status === 'invalid' ? state.fieldErrors : undefined;

  return (
    <form action={formAction} noValidate className="flex flex-col gap-4">
      <div>
        <label htmlFor="contact-name">{labels.name}</label>
        <input
          id="contact-name"
          name="name"
          required
          aria-invalid={Boolean(fieldErrors?.name)}
          aria-describedby={fieldErrors?.name ? 'contact-name-error' : undefined}
        />
        {fieldErrors?.name && (
          <p id="contact-name-error" className="text-sm text-red-600 dark:text-red-400">
            {labels.required}
          </p>
        )}
      </div>

      {/* honeypot — ซ่อนจากตาและจาก screen reader */}
      <input
        type="text"
        name="company"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="sr-only"
      />

      <button type="submit" disabled={isPending}>
        {isPending ? labels.submitting : labels.submit}
      </button>

      {/* ประกาศผลให้ screen reader */}
      <p role={state.status === 'success' ? 'status' : 'alert'} aria-live="polite">
        {state.status === 'success' && labels.success}
        {state.status === 'error' && labels.error}
        {state.status === 'rateLimited' && labels.rateLimited}
      </p>
    </form>
  );
}
```

### กฎของฟอร์มฝั่ง UI

- ทุก input มี `<label htmlFor>` ผูก `id` จริง (`contact-<field>`) — placeholder ไม่นับเป็น label
- error ผูกด้วย `aria-describedby` + `aria-invalid`
- ปุ่ม disable ตอน `isPending` + เปลี่ยนข้อความเป็น `labels.submitting`
- ข้อความทุกตัวมาจาก dictionary ผ่าน prop (client component ห้าม import dictionary)
- ห้าม `alert()` / `toast` จาก lib ภายนอก — ใช้ inline status ที่มี `role`
- ห้าม `event.preventDefault()` + `fetch()` เอง — ใช้ `action={formAction}` เพื่อให้ทำงานได้แม้ JS ยังไม่โหลด

## Mailer

```ts
// src/lib/mailer.ts  — server-only
import { Resend } from 'resend';
import { serverEnv } from './env';
import type { ContactInput } from '@/features/contact/schema';

const resend = new Resend(serverEnv.RESEND_API_KEY);

export async function sendContactEmail(input: ContactInput): Promise<void> {
  const { error } = await resend.emails.send({
    from: serverEnv.CONTACT_FROM_EMAIL,     // ต้องเป็นโดเมนที่ verify แล้ว
    to: serverEnv.CONTACT_TO_EMAIL,
    replyTo: input.email,                   // ตอบกลับหาคนส่งได้
    subject: `[Portfolio] ${input.name}`,
    text: `From: ${input.name} <${input.email}>\n\n${input.message}`,  // plain text = ไม่มีช่อง XSS
  });

  if (error) throw new Error(error.message);
}
```

- **ส่งเป็น `text` เป็นค่าเริ่มต้น** — ถ้าจำเป็นต้องใช้ HTML ต้อง escape ค่าที่ผู้ใช้กรอกทุกตัว
- ห้ามเอา input ของผู้ใช้ไปใส่ `from` หรือ header ใดๆ (email header injection)
- `subject` ต้องตัดขึ้นบรรทัดใหม่ออก (`\r`, `\n`) ก่อนใช้

## Rate limit

```ts
// src/lib/rateLimit.ts — in-memory ใช้ได้กับ deploy instance เดียว
const WINDOW_MS = 60_000 * 10;   // 10 นาที
const MAX_REQUESTS = 3;

const hits = new Map<string, number[]>();

export const checkRateLimit = (key: string): boolean => {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_REQUESTS) return false;
  hits.set(key, [...recent, now]);
  return true;
};
```

> **ข้อจำกัดที่ต้องรู้:** in-memory reset ทุกครั้งที่ instance รีสตาร์ท และไม่แชร์ข้าม instance/serverless — พอสำหรับพอร์ตฟอลิโอ ถ้าเจอ spam จริงค่อยย้ายไป Upstash Redis (ต้องถามก่อนเพิ่ม dependency)

## ห้าม (สรุป)

- ❌ ส่งฟอร์มด้วย `fetch` จาก client ไป route handler ที่ไม่มี validate
- ❌ validate แค่ฝั่ง client
- ❌ secret หลุดเข้า client (`NEXT_PUBLIC_`, import mailer ใน client component)
- ❌ ส่ง error ดิบของ provider กลับไปแสดงบนหน้าเว็บ
- ❌ ลืม honeypot / rate limit — endpoint ส่งเมลที่เปิดโล่งคือช่องให้คนอื่นใช้ยิงสแปมด้วยโดเมนของคุณ
- ❌ เก็บข้อความที่คนส่งเข้ามาลงไฟล์ในโปรเจกต์
