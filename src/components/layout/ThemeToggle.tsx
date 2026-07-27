'use client';

import { useCallback, useSyncExternalStore } from 'react';
import { MoonIcon, SunIcon } from '@/components/ui/icons';

const STORAGE_KEY = 'theme';

/** อ่านธีมจาก DOM (class ถูกเซ็ตโดย inline script ใน layout ก่อน hydrate) */
const subscribeToThemeClass = (onChange: () => void): (() => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  return () => observer.disconnect();
};

const getIsDark = (): boolean => document.documentElement.classList.contains('dark');

/** ค่าฝั่ง server ต้องตรงกับ markup แรกที่ render — inline script จะแก้ class ให้ก่อน paint */
const getIsDarkOnServer = (): boolean => false;

interface ThemeToggleProps {
  label: string;
}

export function ThemeToggle({ label }: ThemeToggleProps) {
  const isDark = useSyncExternalStore(subscribeToThemeClass, getIsDark, getIsDarkOnServer);

  const handleToggle = useCallback(() => {
    const next = !getIsDark();
    document.documentElement.classList.toggle('dark', next);

    try {
      localStorage.setItem(STORAGE_KEY, next ? 'dark' : 'light');
    } catch {
      // ตั้งใจปล่อย — บางเบราว์เซอร์ในโหมดส่วนตัวเขียน localStorage ไม่ได้ ธีมยังใช้ได้ในเซสชันนี้
    }
  }, []);

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={label}
      aria-pressed={isDark}
      className="inline-flex size-10 items-center justify-center rounded-xl border border-border text-muted transition-colors hover:border-accent/50 hover:text-foreground"
    >
      {/* ซ้อน 2 ไอคอนแล้วสลับด้วย CSS — ไม่ conditional render ตามธีม เพื่อกัน hydration mismatch */}
      <SunIcon className="size-5 dark:hidden" />
      <MoonIcon className="hidden size-5 dark:block" />
    </button>
  );
}
