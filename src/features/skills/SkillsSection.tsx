import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Section } from '@/components/ui/Section';
import { skillGroups } from '@/content/skills';
import { pick } from '@/content/helpers';
import type { Dictionary } from '@/i18n/getDictionary';
import type { Locale } from '@/i18n/config';

interface SkillsSectionProps {
  locale: Locale;
  dict: Dictionary['skills'];
}

export default function SkillsSection({ locale, dict }: SkillsSectionProps) {
  return (
    <Section id="skills" eyebrow={dict.eyebrow} heading={dict.heading} intro={dict.intro}>
      <ul className="grid gap-6 md:grid-cols-3">
        {skillGroups.map((group) => (
          <Card key={group.id} as="li" variant="interactive" className="flex flex-col p-6">
            <h3 className="text-lg font-bold">{pick(group.label, locale)}</h3>

            <ul className="mt-5 flex flex-wrap gap-2">
              {group.items.map((item) => (
                <li key={item}>
                  <Badge>{item}</Badge>
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </ul>
    </Section>
  );
}
