/**
 * อ่าน env ของฝั่ง server เท่านั้น — ห้าม import ไฟล์นี้จาก client component
 * ตั้งใจไม่ throw ตอน import เพื่อให้ build ผ่านได้แม้ยังไม่ตั้งค่าอีเมล
 */
export interface MailConfig {
  apiKey: string;
  fromEmail: string;
  toEmail: string;
}

export const getMailConfig = (): MailConfig | null => {
  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.CONTACT_FROM_EMAIL;
  const toEmail = process.env.CONTACT_TO_EMAIL;

  if (!apiKey || !fromEmail || !toEmail) return null;

  return { apiKey, fromEmail, toEmail };
};
