/**
 * rate limit แบบ in-memory
 * ข้อจำกัด: รีเซ็ตเมื่อ instance restart และไม่แชร์ข้ามหลาย instance
 * พอสำหรับเว็บพอร์ตโฟลิโอ — ถ้าเจอสแปมจริงให้ย้ายไป Redis
 */
const WINDOW_MS = 10 * 60_000;
const MAX_REQUESTS = 3;
const MAX_TRACKED_KEYS = 500;

const hits = new Map<string, number[]>();

export const checkRateLimit = (key: string): boolean => {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((timestamp) => now - timestamp < WINDOW_MS);

  if (recent.length >= MAX_REQUESTS) return false;

  // กัน map โตไม่จำกัดถ้ามี IP เข้ามาเยอะ
  if (hits.size > MAX_TRACKED_KEYS) hits.clear();

  hits.set(key, [...recent, now]);
  return true;
};
