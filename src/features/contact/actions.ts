'use server';

import { headers } from 'next/headers';
import { sendContactEmail } from '@/lib/mailer';
import { checkRateLimit } from '@/lib/rateLimit';
import type { ContactFormState } from './types';
import { isHoneypotFilled, validateContactForm } from './validation';

const getClientIp = async (): Promise<string> => {
  const headerList = await headers();
  return headerList.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
};

export async function submitContact(
  _prevState: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  // 1. honeypot — ตอบ success เพื่อไม่บอก bot ว่าถูกจับได้ แต่ไม่ส่งเมล
  if (isHoneypotFilled(formData)) return { status: 'success' };

  // 2. validate ฝั่ง server เสมอ (client validation กันแค่การพิมพ์ผิด)
  const result = validateContactForm(formData);
  if (!result.ok) return { status: 'invalid', fieldErrors: result.fieldErrors };

  // 3. rate limit ต่อ IP
  if (!checkRateLimit(await getClientIp())) return { status: 'rateLimited' };

  // 4. ส่งเมล — บรรทัดสุดท้าย เกิดเมื่อผ่านทุก guard
  try {
    const sendResult = await sendContactEmail(result.data);

    if (sendResult === 'notConfigured') {
      // ยังไม่ตั้งค่า env ของอีเมล — log ฝั่ง server, ผู้ใช้เห็นเป็น error ทั่วไป
      console.error('[contact] mail config missing: RESEND_API_KEY / CONTACT_FROM_EMAIL / CONTACT_TO_EMAIL');
      return { status: 'error' };
    }

    if (sendResult === 'failed') return { status: 'error' };

    return { status: 'success' };
  } catch (error) {
    console.error('[contact] unexpected send failure', error);
    return { status: 'error' };
  }
}
