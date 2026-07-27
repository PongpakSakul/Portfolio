import { ImageResponse } from 'next/og';
import { pick } from '@/content/helpers';
import { profile } from '@/content/profile';
import { DEFAULT_LOCALE, LOCALES, isLocale } from '@/i18n/config';
import { getDictionary } from '@/i18n/getDictionary';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'Portfolio cover';

// สร้างรูปตอน build ทั้ง 2 ภาษา ไม่ต้องเรนเดอร์ตอนมีคนขอ
export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

interface OgImageProps {
  params: Promise<{ locale: string }>;
}

/** ใน ImageResponse ใช้ inline style เท่านั้น (Tailwind ใช้ไม่ได้) และทุก element ต้องระบุ display */
export default async function OpengraphImage({ params }: OgImageProps) {
  const { locale } = await params;
  const activeLocale = isLocale(locale) ? locale : DEFAULT_LOCALE;
  const dict = await getDictionary(activeLocale);

  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          width: '100%',
          height: '100%',
          padding: '80px',
          backgroundColor: '#09090b',
          color: '#fafafa',
          fontSize: 64,
        }}
      >
        <div style={{ display: 'flex', fontSize: 28, color: '#818cf8', letterSpacing: 4 }}>
          {pick(profile.role, activeLocale).toUpperCase()}
        </div>
        <div style={{ display: 'flex', marginTop: 24, fontWeight: 800, lineHeight: 1.2 }}>
          {dict.meta.ogHeadline}
        </div>
        <div style={{ display: 'flex', marginTop: 32, fontSize: 32, color: '#a1a1aa' }}>
          {pick(profile.name, activeLocale)}
        </div>
      </div>
    ),
    size,
  );
}
