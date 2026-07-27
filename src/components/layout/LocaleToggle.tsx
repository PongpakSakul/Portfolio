'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LOCALES, LOCALE_COOKIE, LOCALE_LABEL, type Locale } from '@/i18n/config';
import { cn } from '@/utils/cn';
import { setCookie } from '@/utils/cookie';

interface LocaleToggleProps {
  current: Locale;
  label: string;
}

const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export function LocaleToggle({ current, label }: LocaleToggleProps) {
  const pathname = usePathname();

  /** สลับเฉพาะ segment แรก คง path ที่เหลือไว้ (อยู่หน้าเดิมหลังเปลี่ยนภาษา) */
  const buildHref = (next: Locale): string => {
    const segments = pathname.split('/');
    if (segments.length < 2) return `/${next}`;
    segments[1] = next;
    return segments.join('/');
  };

  /** จำภาษาที่เลือกไว้ให้ proxy ใช้ตอนเข้า path ที่ไม่มี locale ครั้งถัดไป */
  const rememberLocale = (next: Locale) => {
    setCookie(LOCALE_COOKIE, next, COOKIE_MAX_AGE);
  };

  return (
    <nav aria-label={label} className="flex items-center rounded-xl border border-border p-0.5">
      {LOCALES.map((locale) => {
        const isActive = locale === current;

        return (
          <Link
            key={locale}
            href={buildHref(locale)}
            hrefLang={locale}
            aria-current={isActive ? 'true' : undefined}
            onClick={() => rememberLocale(locale)}
            className={cn(
              'rounded-[10px] px-2.5 py-1.5 text-xs font-semibold transition-colors',
              isActive ? 'bg-accent text-accent-foreground' : 'text-muted hover:text-foreground',
            )}
          >
            {LOCALE_LABEL[locale]}
          </Link>
        );
      })}
    </nav>
  );
}
