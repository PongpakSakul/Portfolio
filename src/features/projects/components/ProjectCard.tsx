import Image from 'next/image';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { CodeIcon, ExternalLinkIcon } from '@/components/ui/icons';
import { getProjectInitials, pick } from '@/content/helpers';
import type { Locale } from '@/i18n/config';
import type { Project } from '@/types/content';
import { interpolate } from '@/utils/interpolate';

export interface ProjectCardLabels {
  featuredBadge: string;
  viewDemo: string;
  viewCode: string;
  roleLabel: string;
  openDemo: string;
  openRepo: string;
}

interface ProjectCardProps {
  project: Project;
  locale: Locale;
  labels: ProjectCardLabels;
  /** true เฉพาะการ์ดแรก (รูปที่มีโอกาสเป็น LCP) */
  priority?: boolean;
}

export function ProjectCard({ project, locale, labels, priority = false }: ProjectCardProps) {
  const { cover, links } = project;

  return (
    <Card as="article" variant="interactive" className="flex h-full flex-col overflow-hidden">
      {cover ? (
        <Image
          src={cover.src}
          alt={pick(cover.alt, locale)}
          width={cover.width}
          height={cover.height}
          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
          priority={priority}
          className="aspect-16/10 w-full object-cover"
        />
      ) : (
        // ยังไม่มีรูป cover → placeholder ตกแต่ง ไม่ต้องมี alt
        <div
          aria-hidden="true"
          className="flex aspect-16/10 w-full items-center justify-center bg-elevated text-3xl font-extrabold text-gradient"
        >
          {getProjectInitials(project.title)}
        </div>
      )}

      <div className="flex flex-1 flex-col gap-3 p-6">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg font-bold">{project.title}</h3>
          <span className="shrink-0 text-xs text-muted">{project.year}</span>
        </div>

        {project.featured && <Badge tone="accent">{labels.featuredBadge}</Badge>}

        <p className="text-sm leading-relaxed text-muted">{pick(project.summary, locale)}</p>

        <p className="text-xs text-muted">
          <span className="font-semibold">{labels.roleLabel}:</span>{' '}
          {pick(project.role, locale)}
        </p>

        <ul className="mt-auto flex flex-wrap gap-1.5 pt-3">
          {project.tech.map((tech) => (
            <li key={tech}>
              <span className="rounded-md bg-elevated px-2 py-1 font-mono text-[11px] text-muted">
                {tech}
              </span>
            </li>
          ))}
        </ul>

        {(links?.demo || links?.repo) && (
          <div className="flex flex-wrap items-center gap-4 border-t border-border pt-4 text-xs font-semibold">
            {links.demo && (
              <a
                href={links.demo}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={interpolate(labels.openDemo, { name: project.title })}
                className="inline-flex items-center gap-1.5 text-accent transition-colors hover:text-foreground"
              >
                <ExternalLinkIcon className="size-4" />
                {labels.viewDemo}
              </a>
            )}
            {links.repo && (
              <a
                href={links.repo}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={interpolate(labels.openRepo, { name: project.title })}
                className="inline-flex items-center gap-1.5 text-muted transition-colors hover:text-foreground"
              >
                <CodeIcon className="size-4" />
                {labels.viewCode}
              </a>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
