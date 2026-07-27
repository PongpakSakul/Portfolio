import { pick } from '@/content/helpers';
import type { Locale } from '@/i18n/config';
import type { ExperienceItem as ExperienceItemData } from '@/types/content';
import { formatDateRange } from '@/utils/formatDate';

interface TimelineItemProps {
  item: ExperienceItemData;
  locale: Locale;
  presentLabel: string;
}

export function TimelineItem({ item, locale, presentLabel }: TimelineItemProps) {
  const isCurrent = item.endDate === null;

  return (
    <li className="relative pb-10 pl-8 last:pb-0">
      <span
        aria-hidden="true"
        className={
          isCurrent
            ? 'absolute top-1.5 -left-[6.5px] size-3 rounded-full bg-accent ring-4 ring-background'
            : 'absolute top-1.5 -left-[6.5px] size-3 rounded-full bg-border ring-4 ring-background'
        }
      />

      <p className="text-xs font-semibold tracking-wide text-accent">
        {formatDateRange(item.startDate, item.endDate, locale, presentLabel)}
      </p>

      <h3 className="mt-1.5 text-lg font-bold">{pick(item.position, locale)}</h3>
      <p className="text-sm text-muted">{item.company}</p>

      <ul className="mt-3 flex flex-col gap-1.5">
        {pick(item.summary, locale).map((line) => (
          <li key={line.slice(0, 24)} className="flex gap-2 text-sm leading-relaxed text-muted">
            <span aria-hidden="true" className="text-accent">
              —
            </span>
            {line}
          </li>
        ))}
      </ul>

      <ul className="mt-3 flex flex-wrap gap-1.5">
        {item.tech.map((tech) => (
          <li key={tech}>
            <span className="rounded-md bg-elevated px-2 py-1 font-mono text-[11px] text-muted">
              {tech}
            </span>
          </li>
        ))}
      </ul>
    </li>
  );
}
