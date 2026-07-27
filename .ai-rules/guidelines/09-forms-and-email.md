# 09. Contact Form & Email

> เว็บนี้มี form เดียว: **contact form ที่ส่งอีเมลจริง**
> รูปแบบ: `<form action={serverAction}>` + `useActionState` — **ไม่มี** API client, ไม่มี form library, ไม่มี fetch จาก client
> **implementation ปัจจุบันเป็น zero-dependency**: validator เขียนเอง + เรียก Resend REST API ด้วย `fetch`

## สถาปัตยกรรม (ของจริงในโปรเจกต์)

```
features/contact/
├── ContactSection.tsx        # Server Component — การ์ดข้อมูลติดต่อ + ประกอบฟอร์ม
├── components/
│   └── ContactForm.tsx       # 'use client' — useActionState + map error code → ข้อความ
├── actions.ts                # 'use server' — honeypot → validate → rate limit → ส่งเมล
├── validation.ts             # validator + ContactInput + error code (ไม่มีข้อความในนี้)
└── types.ts                  # ContactFormState (discriminated union)
src/lib/
├── env.ts                    # getMailConfig() — อ่าน env, คืน null ถ้ายังไม่ตั้งค่า
├── mailer.ts                 # ส่งเมลผ่าน Resend REST API (server-only)
└── rateLimit.ts              # จำกัด 3 ครั้ง / 10 นาที ต่อ IP (in-memory)
```

## Dependency

**ตอนนี้ไม่ต้องติดตั้งอะไรเพิ่ม** — validation เขียนเองใน `validation.ts` และส่งเมลด้วย `fetch` ไปที่ `https://api.resend.com/emails`

ถ้าฟอร์มโตขึ้น (หลาย field, nested, transform) ค่อยพิจารณา `zod`:

```bash
npm i -E zod          # ต้องขออนุมัติก่อน — ดูกฎเหล็กข้อ 8 ใน README
```

แล้วแทน `validateContactForm` ด้วย `schema.safeParse` โดย **ยังคง return error เป็น code ไม่ใช่ข้อความ** เพื่อให้แปลตามภาษาได้

> ถ้าจะใช้ SMTP ของตัวเองแทน Resend ให้เปลี่ยนแค่ `src/lib/mailer.ts` (interface `sendContactEmail(input) => SendResult`) ไฟล์อื่นไม่ต้องแก้

## Environment variables

```bash
# .env.example  (commit ได้ — ค่าว่าง)
NEXT_PUBLIC_SITE_URL=
RESEND_API_KEY=
CONTACT_TO_EMAIL=
CONTACT_FROM_EMAIL=
```

```ts
// src/lib/env.ts — คืน null ถ้ายังไม่ตั้งค่า (ตั้งใจไม่ throw ตอน import เพื่อให้ build ผ่าน)
export const getMailConfig = (): MailConfig | null => {
  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.CONTACT_FROM_EMAIL;
  const toEmail = process.env.CONTACT_TO_EMAIL;

  if (!apiKey || !fromEmail || !toEmail) return null;
  return { apiKey, fromEmail, toEmail };
};
```

> **ทำไมไม่ throw ตอน import:** `actions.ts` import `mailer` ซึ่ง import `env` — ถ้า throw ตอน import จะทำให้ `npm run build` ล้มเหลวในเครื่องที่ยังไม่มี `.env.local` แทนที่จะล้มเฉพาะตอนมีคนกดส่งฟอร์ม

**กฎเหล็กเรื่อง secret:**
- ❌ ห้ามใส่ API key ใน `NEXT_PUBLIC_*`
- ❌ ห้าม import `@/lib/env` หรือ `@/lib/mailer` เข้า client component (จะหลุดเข้า bundle)
- ❌ ห้าม `console.log(serverEnv)` หรือ log ค่า key แม้บางส่วน
- ✅ `.env.local` ต้องอยู่ใน `.gitignore` (เช็คก่อน commit ทุกครั้ง)

## Validation

```ts
// features/contact/validation.ts
export type ContactErrorCode = 'required' | 'invalidEmail' | 'tooShort' | 'tooLong';
export type FieldErrors = Partial<Record<ContactField, ContactErrorCode>>;

export type ValidationResult =
  | { ok: true; data: ContactInput }
  | { ok: false; fieldErrors: FieldErrors };

export const validateContactForm = (formData: FormData): ValidationResult => { /* ... */ };

/** honeypot: field ที่ซ่อนไว้ ต้องว่างเสมอ ถ้ามีค่า = bot */
export const isHoneypotFilled = (formData: FormData): boolean => /* ... */;
```

**กฎสำคัญ:** validator คืน **error code** ไม่ใช่ข้อความ — `ContactForm` map code เป็นข้อความจาก dictionary ตามภาษา
ถ้าใส่ข้อความไทยลงใน validator ฝั่ง server ฟอร์มภาษาอังกฤษจะขึ้นข้อความไทย

## Server Action

```ts
// features/contact/actions.ts
'use server';

export async function submitContact(
  _prevState: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  // 1. honeypot — ตอบ success เพื่อไม่บอก bot ว่าถูกจับได้ แต่ไม่ส่งเมล
  if (isHoneypotFilled(formData)) return { status: 'success' };

  // 2. validate ฝั่ง server เสมอ
  const result = validateContactForm(formData);
  if (!result.ok) return { status: 'invalid', fieldErrors: result.fieldErrors };

  // 3. rate limit ต่อ IP
  if (!checkRateLimit(await getClientIp())) return { status: 'rateLimited' };

  // 4. ส่งเมล — บรรทัดสุดท้าย เกิดเมื่อผ่านทุก guard
  try {
    const sendResult = await sendContactEmail(result.data);

    if (sendResult === 'notConfigured') {
      console.error('[contact] mail config missing');
      return { status: 'error' };
    }
    if (sendResult === 'failed') return { status: 'error' };

    return { status: 'success' };
  } catch (error) {
    console.error('[contact] unexpected send failure', error);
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
  | { status: 'invalid'; fieldErrors: FieldErrors }   // FieldErrors = Partial<Record<ContactField, ContactErrorCode>>
  | { status: 'rateLimited' }
  | { status: 'success' }
  | { status: 'error' };

export const INITIAL_CONTACT_STATE: ContactFormState = { status: 'idle' };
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
// src/lib/mailer.ts — server-only, ไม่พึ่ง SDK
export type SendResult = 'sent' | 'notConfigured' | 'failed';

/** ตัด CR/LF ก่อนเอาค่าของผู้ใช้ไปใส่ header (กัน email header injection) */
const sanitizeHeaderValue = (value: string): string =>
  value.replace(/[\r\n]+/g, ' ').trim().slice(0, 100);

export async function sendContactEmail(input: ContactInput): Promise<SendResult> {
  const config = getMailConfig();
  if (!config) return 'notConfigured';

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: config.fromEmail,          // ต้องเป็นโดเมนที่ verify กับ Resend แล้ว
      to: [config.toEmail],
      reply_to: input.email,           // ตอบกลับหาคนส่งได้
      subject: `[Portfolio] ${sanitizeHeaderValue(input.name)}`,
      text: `From: ${input.name} <${input.email}>\n\n${input.message}`,
    }),
  });

  if (!response.ok) {
    console.error('[mailer] resend responded with', response.status);   // log แค่ status ห้าม log body
    return 'failed';
  }

  return 'sent';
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
