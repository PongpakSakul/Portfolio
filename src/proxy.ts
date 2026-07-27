import { NextResponse, type NextRequest } from 'next/server';
import { DEFAULT_LOCALE, LOCALES, LOCALE_COOKIE, isLocale } from '@/i18n/config';

/**
 * Next 16 เปลี่ยนชื่อ convention จาก `middleware` เป็น `proxy`
 * หน้าที่เดียว: path ที่ไม่มี locale → redirect ไปภาษาที่จำไว้ หรือภาษา default
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const hasLocale = LOCALES.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`),
  );
  if (hasLocale) return NextResponse.next();

  const cookieLocale = request.cookies.get(LOCALE_COOKIE)?.value;
  const locale = cookieLocale && isLocale(cookieLocale) ? cookieLocale : DEFAULT_LOCALE;

  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === '/' ? '' : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // ข้าม _next, api และไฟล์ที่มีนามสกุล (favicon, sitemap.xml, robots.txt ฯลฯ)
  matcher: ['/((?!_next|api|.*\\..*).*)'],
};
