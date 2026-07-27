import { Section } from '@/components/ui/Section';
import { experience } from '@/content/experience';
import type { Dictionary } from '@/i18n/getDictionary';
import type { Locale } from '@/i18n/config';
import { TimelineItem } from './components/TimelineItem';

interface ExperienceSectionProps {
  locale: Locale;
  dict: Dictionary['experience'];
}

export default function ExperienceSection({ locale, dict }: ExperienceSectionProps) {
  return (
    <Section id="experience" eyebrow={dict.eyebrow} heading={dict.heading} intro={dict.intro}>
      {experience.length === 0 ? (
        <p className="text-center text-muted">{dict.empty}</p>
      ) : (
        <ol className="mx-auto flex max-w-3xl flex-col border-l border-border">
          {experience.map((item) => (
            <TimelineItem
              key={item.id}
              item={item}
              locale={locale}
              presentLabel={dict.present}
            />
          ))}
        </ol>
      )}
    </Section>
  );
}
