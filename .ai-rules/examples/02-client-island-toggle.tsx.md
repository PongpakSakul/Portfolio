# Example: Client Island — Theme Toggle

client island ที่ดี = เล็ก, ทำเรื่องเดียว, รับข้อความเป็น prop, ไม่ import dictionary/content เอง

```tsx
// src/components/layout/ThemeToggle.tsx
'use client';

import { useCallback, useEffect, useState } from 'react';
import { cn } from '@/utils/cn';

type ThemePreference = 'light' | 'dark' | 'system';

const STORAGE_KEY = 'theme';

interface ThemeToggleProps {
  // ข้อความมาจาก dictionary ผ่าน server component ที่ครอบอยู่
  labels: { toggleTheme: string; light: string; dark: string };
}

const readStoredPreference = (): ThemePreference => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === 'light' || stored === 'dark' ? stored : 'system';
  } catch {
    // ตั้งใจปล่อย — private mode บางเบราว์เซอร์อ่าน localStorage ไม่ได้
    return 'system';
  }
};

const resolveIsDark = (preference: ThemePreference): boolean =>
  preference === 'dark' ||
  (preference === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);

export function ThemeToggle({ labels }: ThemeToggleProps) {
  // เริ่มที่ 'system' ให้ตรงกับ HTML ที่ server ส่งมา แล้วค่อย sync ใน effect (กัน hydration mismatch)
  const [preference, setPreference] = useState<ThemePreference>('system');

  useEffect(() => {
    setPreference(readStoredPreference());
  }, []);

  const handleToggle = useCallback(() => {
    const next: ThemePreference = resolveIsDark(preference) ? 'light' : 'dark';
    setPreference(next);
    document.documentElement.classList.toggle('dark', next === 'dark');
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ตั้งใจปล่อย — ธีมยังใช้ได้ในเซสชันนี้ แค่ไม่ถูกจำข้ามครั้ง
    }
  }, [preference]);

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={labels.toggleTheme}
      className={cn(
        'inline-flex size-10 items-center justify-center rounded-full',
        'border border-border text-foreground',
        'transition-colors hover:bg-surface',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
      )}
    >
      {/* ซ้อน 2 ไอคอนแล้วสลับด้วย CSS — ไม่ conditional render ตาม theme */}
      <SunIcon className="size-5 dark:hidden" />
      <MoonIcon className="hidden size-5 dark:block" />
    </button>
  );
}
```

ใช้จาก Server Component:

```tsx
// src/components/layout/Header.tsx  (Server Component)
import { ThemeToggle } from './ThemeToggle';
import { LocaleToggle } from './LocaleToggle';

export function Header({ locale, dict }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur">
      <Container className="flex h-16 items-center justify-between">
        <Nav dict={dict.nav} />
        <div className="flex items-center gap-2">
          <LocaleToggle current={locale} label={dict.a11y.toggleLanguage} />
          <ThemeToggle labels={dict.a11y} />
        </div>
      </Container>
    </header>
  );
}
```

## จุดที่ต้องสังเกต

| ทำ | เพราะ |
|---|---|
| ไอคอนซ้อนกันแล้วซ่อนด้วย `dark:hidden` / `dark:block` | ถ้า `{isDark ? <Sun/> : <Moon/>}` จะ mismatch ตอน hydrate เพราะ server ไม่รู้ธีม |
| `useState('system')` แล้ว sync ใน `useEffect` | markup แรกต้องตรงกับที่ server render |
| class `dark` ถูกเซ็ตครั้งแรกโดย inline script ใน root layout | กัน flash ก่อน React hydrate — ดู [03-styling-and-theming](../guidelines/03-styling-and-theming.md#dark-mode--กฎการทำ-toggle) |
| `aria-label` มาจาก prop | ปุ่มไอคอนล้วนต้องมีชื่อให้ screen reader และต้องแปลได้ |
| `focus-visible:outline-*` | ห้ามลบ focus ring |
| `catch` มี comment | ห้าม `catch {}` เปล่า |

## ❌ ห้าม

```tsx
// ❌ conditional render ตาม theme
{isDark ? <SunIcon /> : <MoonIcon />}

// ❌ import dictionary ใน client component
import th from '@/i18n/dictionaries/th';

// ❌ อ่าน localStorage ตอน render (server ไม่มี localStorage → พัง)
const [theme] = useState(localStorage.getItem('theme'));

// ❌ เอา 'use client' ไปใส่ที่ Header ทั้งก้อนเพราะมีปุ่ม 2 ตัว
```
