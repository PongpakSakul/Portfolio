const FALLBACK_URL = 'http://localhost:3000';

/** ต้องเป็น absolute URL — ตั้งค่า NEXT_PUBLIC_SITE_URL ตอน deploy */
export const SITE = {
  url: process.env.NEXT_PUBLIC_SITE_URL ?? FALLBACK_URL,
  name: 'Your Name',
  handle: '@your-handle',
} as const;
