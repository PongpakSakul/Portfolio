import { getMailConfig } from './env';
import type { ContactInput } from '@/features/contact/validation';

const RESEND_ENDPOINT = 'https://api.resend.com/emails';

export type SendResult = 'sent' | 'notConfigured' | 'failed';

/** ตัด CR/LF ก่อนเอาค่าของผู้ใช้ไปใส่ header ของอีเมล (กัน header injection) */
const sanitizeHeaderValue = (value: string): string =>
  value.replace(/[\r\n]+/g, ' ').trim().slice(0, 100);

/**
 * ส่งอีเมลผ่าน Resend REST API ด้วย fetch — ไม่ต้องติดตั้ง SDK เพิ่ม
 * ส่งเป็น plain text เท่านั้น จึงไม่มีช่องทาง HTML injection
 */
export async function sendContactEmail(input: ContactInput): Promise<SendResult> {
  const config = getMailConfig();
  if (!config) return 'notConfigured';

  const response = await fetch(RESEND_ENDPOINT, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: config.fromEmail,
      to: [config.toEmail],
      reply_to: input.email,
      subject: `[Portfolio] ${sanitizeHeaderValue(input.name)}`,
      text: `From: ${input.name} <${input.email}>\n\n${input.message}`,
    }),
  });

  if (!response.ok) {
    // log แค่ status — ห้าม log body ที่อาจมี key หรือข้อมูลผู้ส่ง
    console.error('[mailer] resend responded with', response.status);
    return 'failed';
  }

  return 'sent';
}
