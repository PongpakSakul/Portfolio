import { Container } from '@/components/ui/Container';
import { LinkButton } from '@/components/ui/Button';
import { DEFAULT_LOCALE } from '@/i18n/config';
import { getDictionary } from '@/i18n/getDictionary';

/**
 * not-found ไม่มี params ให้อ่าน (Next เรียกตอน notFound() หรือ route ไม่ match)
 * จึงใช้ภาษา default — ถ้าอยากได้ตามภาษา ต้องทำ catch-all route แทน
 */
export default async function LocaleNotFound() {
  const dict = await getDictionary(DEFAULT_LOCALE);

  return (
    <Container className="flex flex-col items-center py-28 text-center">
      <p className="font-mono text-sm font-semibold text-accent">404</p>
      <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
        {dict.notFound.heading}
      </h1>
      <p className="mt-3 max-w-md text-muted">{dict.notFound.description}</p>
      <LinkButton href={`/${DEFAULT_LOCALE}`} className="mt-8">
        {dict.notFound.backHome}
      </LinkButton>
    </Container>
  );
}
