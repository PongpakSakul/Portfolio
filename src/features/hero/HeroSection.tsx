import { Container } from '@/components/ui/Container';
import { LinkButton } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ArrowRightIcon } from '@/components/ui/icons';
import { profile } from '@/content/profile';
import { pick } from '@/content/helpers';
import type { Dictionary } from '@/i18n/getDictionary';
import type { Locale } from '@/i18n/config';
import { STAT_KEYS } from '@/types/content';

interface HeroSectionProps {
  locale: Locale;
  dict: Dictionary['hero'];
}

export default function HeroSection({ locale, dict }: HeroSectionProps) {
  return (
    <section id="home" className="relative scroll-mt-24 overflow-hidden">
      {/* แสงพื้นหลัง — ตกแต่งล้วน ไม่รับ pointer event */}
      <div
        aria-hidden="true"
        className="hero-glow pointer-events-none absolute inset-x-0 top-0 h-[420px]"
      />

      <Container className="relative flex flex-col items-center py-20 text-center md:py-28">
        {profile.isAvailableForWork && (
          <p className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-4 py-1.5 text-xs font-semibold text-accent">
            <span
              aria-hidden="true"
              className="size-2 rounded-full bg-accent motion-safe:animate-pulse"
            />
            {dict.badge}
          </p>
        )}

        <h1 className="mt-8 max-w-4xl text-4xl font-extrabold tracking-tight text-balance sm:text-5xl lg:text-6xl">
          {dict.headingLead} <span className="text-gradient">{dict.headingHighlight}</span>{' '}
          {dict.headingTail}
        </h1>

        <p className="mt-4 text-sm font-medium text-accent">{pick(profile.role, locale)}</p>

        <p className="mt-4 max-w-2xl text-base text-muted text-pretty">{dict.intro}</p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <LinkButton href="#projects">
            {dict.ctaProjects}
            <ArrowRightIcon className="size-4" />
          </LinkButton>
          <LinkButton href="#contact" variant="outline">
            {dict.ctaContact}
          </LinkButton>
        </div>

        <ul
          aria-label={dict.statsLabel}
          className="mt-16 grid w-full max-w-4xl grid-cols-2 gap-4 sm:grid-cols-4"
        >
          {STAT_KEYS.map((key) => (
            <Card key={key} as="li" className="flex flex-col items-center gap-1 p-5">
              <span className="text-2xl font-extrabold sm:text-3xl">{profile.stats[key]}</span>
              <span className="text-xs text-muted">{dict.stats[key]}</span>
            </Card>
          ))}
        </ul>
      </Container>
    </section>
  );
}
