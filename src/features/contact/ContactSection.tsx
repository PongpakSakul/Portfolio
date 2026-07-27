import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Section } from '@/components/ui/Section';
import { MailIcon, MapPinIcon } from '@/components/ui/icons';
import { profile } from '@/content/profile';
import { pick } from '@/content/helpers';
import type { Dictionary } from '@/i18n/getDictionary';
import type { Locale } from '@/i18n/config';
import { ContactForm } from './components/ContactForm';

interface ContactSectionProps {
  locale: Locale;
  dict: Dictionary['contact'];
}

export default function ContactSection({ locale, dict }: ContactSectionProps) {
  return (
    <Section id="contact" eyebrow={dict.eyebrow} heading={dict.heading} intro={dict.intro}>
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="p-6 md:p-8 lg:col-span-5">
          <h3 className="text-lg font-bold">{dict.infoHeading}</h3>

          <dl className="mt-6 flex flex-col gap-5 text-sm">
            <div className="flex flex-col gap-1">
              <dt className="text-xs tracking-wide text-muted uppercase">{dict.emailLabel}</dt>
              <dd>
                <a
                  href={`mailto:${profile.email}`}
                  className="inline-flex items-center gap-2 font-medium transition-colors hover:text-accent"
                >
                  <MailIcon className="size-4 text-accent" />
                  {profile.email}
                </a>
              </dd>
            </div>

            <div className="flex flex-col gap-1">
              <dt className="text-xs tracking-wide text-muted uppercase">{dict.locationLabel}</dt>
              <dd className="inline-flex items-center gap-2 font-medium">
                <MapPinIcon className="size-4 text-accent" />
                {pick(profile.location, locale)}
              </dd>
            </div>

            <div className="flex flex-col gap-1">
              <dt className="text-xs tracking-wide text-muted uppercase">{dict.statusLabel}</dt>
              <dd>
                {profile.isAvailableForWork ? (
                  <Badge tone="success">
                    <span
                      aria-hidden="true"
                      className="size-2 rounded-full bg-success motion-safe:animate-pulse"
                    />
                    {dict.statusAvailable}
                  </Badge>
                ) : (
                  <Badge>{dict.statusBusy}</Badge>
                )}
              </dd>
            </div>
          </dl>
        </Card>

        <Card className="p-6 md:p-8 lg:col-span-7">
          <h3 className="text-lg font-bold">{dict.formHeading}</h3>
          <div className="mt-6">
            <ContactForm labels={dict.form} />
          </div>
        </Card>
      </div>
    </Section>
  );
}
