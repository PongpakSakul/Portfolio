import { Card } from '@/components/ui/Card';
import { Section } from '@/components/ui/Section';
import { MapPinIcon } from '@/components/ui/icons';
import { experience } from '@/content/experience';
import { profile } from '@/content/profile';
import { pick } from '@/content/helpers';
import type { Dictionary } from '@/i18n/getDictionary';
import type { Locale } from '@/i18n/config';
import { formatDateRange } from '@/utils/formatDate';

interface AboutSectionProps {
  locale: Locale;
  dict: Dictionary['about'];
  presentLabel: string;
}

const JOURNEY_LIMIT = 2;

export default function AboutSection({ locale, dict, presentLabel }: AboutSectionProps) {
  const journey = experience.slice(0, JOURNEY_LIMIT);

  return (
    <Section id="about" eyebrow={dict.eyebrow} heading={dict.heading}>
      <Card className="grid gap-8 p-6 md:grid-cols-12 md:p-10">
        <div className="md:col-span-7">
          <h3 className="text-xl font-bold">{dict.lead}</h3>

          {pick(profile.bio, locale).map((paragraph) => (
            <p key={paragraph.slice(0, 24)} className="mt-4 leading-relaxed text-muted">
              {paragraph}
            </p>
          ))}

          <p className="mt-6 inline-flex items-center gap-2 text-sm text-muted">
            <MapPinIcon className="size-4 text-accent" />
            <span className="sr-only">{dict.locationLabel}: </span>
            {pick(profile.location, locale)}
          </p>
        </div>

        <div className="border-t border-border pt-6 md:col-span-5 md:border-t-0 md:border-l md:pt-0 md:pl-8">
          <h3 className="text-sm font-semibold tracking-wide text-muted uppercase">
            {dict.journeyHeading}
          </h3>

          <ol className="mt-5 flex flex-col gap-6">
            {journey.map((item) => (
              <li key={item.id} className="relative pl-5">
                <span
                  aria-hidden="true"
                  className="absolute top-2 left-0 size-2.5 rounded-full bg-accent"
                />
                <p className="text-xs font-semibold text-accent">
                  {formatDateRange(item.startDate, item.endDate, locale, presentLabel)}
                </p>
                <p className="mt-1 font-semibold">{pick(item.position, locale)}</p>
                <p className="text-xs text-muted">{item.company}</p>
              </li>
            ))}
          </ol>
        </div>
      </Card>
    </Section>
  );
}
