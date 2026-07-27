import { Container } from '@/components/ui/Container';
import { ArrowUpIcon, SOCIAL_ICON } from '@/components/ui/icons';
import { profile } from '@/content/profile';
import { pick } from '@/content/helpers';
import type { Dictionary } from '@/i18n/getDictionary';
import type { Locale } from '@/i18n/config';
import { interpolate } from '@/utils/interpolate';

interface FooterProps {
  locale: Locale;
  dict: Dictionary;
  /** ส่งมาจาก layout — ค่าถูกคำนวณตอน build ไม่ใช่ตอน render เพื่อไม่ให้ server/client ต่างกัน */
  year: number;
}

export function Footer({ locale, dict, year }: FooterProps) {
  return (
    <footer className="mt-8 border-t border-border bg-surface py-12">
      <Container>
        <div className="flex flex-col items-center gap-8 md:flex-row md:items-start md:justify-between">
          <div className="flex flex-col items-center gap-2 text-center md:items-start md:text-left">
            <p className="text-base font-bold">{pick(profile.name, locale)}</p>
            <p className="max-w-sm text-xs text-muted">{dict.footer.tagline}</p>
          </div>

          <nav aria-label={dict.a11y.socialNav}>
            <ul className="flex items-center gap-3">
              {profile.socials.map((social) => {
                const Icon = SOCIAL_ICON[social.id];
                const isExternal = social.href.startsWith('http');

                return (
                  <li key={social.id}>
                    <a
                      href={social.href}
                      aria-label={social.label}
                      {...(isExternal
                        ? { target: '_blank', rel: 'noopener noreferrer' }
                        : {})}
                      className="flex size-10 items-center justify-center rounded-full border border-border bg-elevated text-muted transition-colors hover:border-accent/50 hover:text-foreground"
                    >
                      <Icon className="size-[18px]" />
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 text-xs text-muted sm:flex-row">
          <p>{interpolate(dict.footer.rights, { year })}</p>
          <a
            href="#home"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground"
          >
            <span>{dict.footer.backToTop}</span>
            <ArrowUpIcon className="size-4" />
          </a>
        </div>
      </Container>
    </footer>
  );
}
