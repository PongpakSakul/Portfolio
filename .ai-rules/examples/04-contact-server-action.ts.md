# Example: Contact Server Action

flow: `<form action>` → Server Action → validate → rate limit → ส่งเมล → return status
**ไม่มี** fetch จาก client, **ไม่มี** API route, **ไม่มี** secret หลุดไป client

## 1. Schema (แชร์ได้ทั้ง 2 ฝั่ง)

```ts
// src/features/contact/schema.ts
import { z } from 'zod';

export const MAX_MESSAGE_LENGTH = 2000;

export const contactSchema = z.object({
  name: z.string().trim().min(1).max(80),
  email: z.string().trim().email().max(160),
  message: z.string().trim().min(10).max(MAX_MESSAGE_LENGTH),
  // honeypot — field ที่ซ่อนไว้ ต้องว่างเสมอ ถ้ามีค่า = bot
  company: z.string().max(0).optional(),
});

export type ContactInput = z.infer<typeof contactSchema>;
```

## 2. State type — discriminated union

```ts
// src/features/contact/types.ts
export type ContactField = 'name' | 'email' | 'message';

export type ContactFormState =
  | { status: 'idle' }
  | { status: 'invalid'; fieldErrors: Partial<Record<ContactField, string[]>> }
  | { status: 'rateLimited' }
  | { status: 'success' }
  | { status: 'error' };
```

## 3. Server Action

```ts
// src/features/contact/actions.ts
'use server';

import { headers } from 'next/headers';
import { contactSchema } from './schema';
import { sendContactEmail } from '@/lib/mailer';
import { checkRateLimit } from '@/lib/rateLimit';
import type { ContactFormState } from './types';

const getClientIp = async (): Promise<string> => {
  const headerList = await headers();
  return headerList.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
};

export async function submitContact(
  _prevState: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  // 1. parse — ถือว่า input จาก client ไม่น่าเชื่อถือเสมอ
  const parsed = contactSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    message: formData.get('message'),
    company: formData.get('company'),
  });

  // 2. hard validation → ออกทันที (ส่งกลับแค่ field + code ไม่ส่งข้อความดิบของ zod)
  if (!parsed.success) {
    return { status: 'invalid', fieldErrors: parsed.error.flatten().fieldErrors };
  }

  // 3. policy guard
  if (!checkRateLimit(await getClientIp())) {
    return { status: 'rateLimited' };
  }

  // 4. side effect — บรรทัดสุดท้าย เกิดเมื่อผ่านทุก guard
  try {
    await sendContactEmail(parsed.data);
    return { status: 'success' };
  } catch (error) {
    // log ฝั่ง server เท่านั้น — ห้ามส่ง error ของ provider กลับไปให้ user เห็น
    console.error('[contact] send failed', error);
    return { status: 'error' };
  }
}
```

## 4. Mailer (server-only)

```ts
// src/lib/mailer.ts
import { Resend } from 'resend';
import { serverEnv } from './env';
import type { ContactInput } from '@/features/contact/schema';

const resend = new Resend(serverEnv.RESEND_API_KEY);

/** ตัด CR/LF กัน header injection ก่อนเอาค่าของผู้ใช้ไปใส่ subject */
const sanitizeHeaderValue = (value: string): string => value.replace(/[\r\n]+/g, ' ').slice(0, 100);

export async function sendContactEmail(input: ContactInput): Promise<void> {
  const { error } = await resend.emails.send({
    from: serverEnv.CONTACT_FROM_EMAIL,          // โดเมนที่ verify แล้วเท่านั้น
    to: serverEnv.CONTACT_TO_EMAIL,
    replyTo: input.email,
    subject: `[Portfolio] ${sanitizeHeaderValue(input.name)}`,
    text: `From: ${input.name} <${input.email}>\n\n${input.message}`,   // plain text = ไม่มีช่อง HTML injection
  });

  if (error) throw new Error(error.message);
}
```

## 5. Client form

```tsx
// src/features/contact/components/ContactForm.tsx
'use client';

import { useActionState } from 'react';
import { submitContact } from '../actions';
import type { ContactFormState } from '../types';

const INITIAL_STATE: ContactFormState = { status: 'idle' };

export function ContactForm({ labels }: ContactFormProps) {
  const [state, formAction, isPending] = useActionState(submitContact, INITIAL_STATE);
  const fieldErrors = state.status === 'invalid' ? state.fieldErrors : undefined;

  return (
    <form action={formAction} noValidate className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <label htmlFor="contact-email">{labels.email}</label>
        <input
          id="contact-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          aria-invalid={Boolean(fieldErrors?.email)}
          aria-describedby={fieldErrors?.email ? 'contact-email-error' : undefined}
          className="rounded-lg border border-border bg-background px-3 py-2"
        />
        {fieldErrors?.email && (
          <p id="contact-email-error" className="text-sm text-red-600 dark:text-red-400">
            {labels.invalidEmail}
          </p>
        )}
      </div>

      {/* honeypot */}
      <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="sr-only" />

      <button type="submit" disabled={isPending} className="...">
        {isPending ? labels.submitting : labels.submit}
      </button>

      <p role={state.status === 'success' ? 'status' : 'alert'} aria-live="polite" className="text-sm">
        {state.status === 'success' && labels.success}
        {state.status === 'error' && labels.error}
        {state.status === 'rateLimited' && labels.rateLimited}
      </p>
    </form>
  );
}
```

## จุดที่ต้องสังเกต

| ทำ | เพราะ |
|---|---|
| `action={formAction}` | ฟอร์มส่งได้แม้ JS ยังไม่โหลดเสร็จ (progressive enhancement) |
| validate ฝั่ง server ทุก field | client validation กันแค่ผู้ใช้พิมพ์ผิด ไม่ใช่มาตรการความปลอดภัย |
| honeypot + rate limit | endpoint ส่งเมลที่เปิดโล่งจะถูกใช้ยิงสแปมด้วยโดเมนของคุณ |
| return union ไม่ throw | client จับสถานะได้ครบทุกกรณีแบบ type-safe |
| `console.error` ฝั่ง server, ส่งกลับแค่ `'error'` | ไม่รั่วข้อมูลระบบ/ค่า config ออกไปหน้าเว็บ |
| ข้อความทุกตัวมาจาก `labels` | client component ห้าม import dictionary |
| `sanitizeHeaderValue` | กัน email header injection |

## ❌ ห้าม

```ts
// ❌ import mailer / env เข้า client component → secret เข้า bundle
'use client';
import { sendContactEmail } from '@/lib/mailer';

// ❌ ส่ง error จริงกลับไป client
return { status: 'error', message: error.message };

// ❌ validate แค่ฝั่ง client แล้วเชื่อเลย
if (!email.includes('@')) return;
await sendContactEmail({ ... });

// ❌ preventDefault + fetch เอง
const handleSubmit = async (e) => { e.preventDefault(); await fetch('/api/contact', ...) };

// ❌ ใส่ค่าของผู้ใช้ลง from
from: input.email
```
