import { Section } from '@/components/ui/Section';
import { projects } from '@/content/projects';
import { sortProjects } from '@/content/helpers';
import type { Dictionary } from '@/i18n/getDictionary';
import type { Locale } from '@/i18n/config';
import { ProjectCard, type ProjectCardLabels } from './components/ProjectCard';

interface ProjectsSectionProps {
  locale: Locale;
  dict: Dictionary['projects'];
  a11y: { openDemo: string; openRepo: string };
}

export default function ProjectsSection({ locale, dict, a11y }: ProjectsSectionProps) {
  const items = sortProjects(projects);

  const labels: ProjectCardLabels = {
    featuredBadge: dict.featuredBadge,
    viewDemo: dict.viewDemo,
    viewCode: dict.viewCode,
    roleLabel: dict.roleLabel,
    openDemo: a11y.openDemo,
    openRepo: a11y.openRepo,
  };

  return (
    <Section id="projects" eyebrow={dict.eyebrow} heading={dict.heading} intro={dict.intro}>
      {items.length === 0 ? (
        <p className="text-center text-muted">{dict.empty}</p>
      ) : (
        <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((project, index) => (
            <li key={project.slug} className="flex">
              <ProjectCard
                project={project}
                locale={locale}
                labels={labels}
                priority={index === 0}
              />
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
