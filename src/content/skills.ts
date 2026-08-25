import type { SkillGroup } from '@/types/content';

export const skillGroups: SkillGroup[] = [
  {
    id: 'frontend',
    label: { th: 'Frontend Development', en: 'Frontend Development' },
    items: [
      'TypeScript',
      'React',
      'Next.js (App Router)',
      'Tailwind CSS',
      'Redux Toolkit & RTK Query',
      'React Router',
      'Module Federation',
      'Rsbuild / RSLib',
      'Lightweight Charts',
      'Recharts',
    ],
  },
  {
    id: 'backend',
    label: { th: 'Backend & Databases', en: 'Backend & Databases' },
    items: [
      'Node.js',
      'Express',
      'REST API Design',
      'Inversify Dependency Injection',
      'PostgreSQL (pg / SQL)',
      'MySQL (mysql2 / SQL)',
      'Apache Kafka',
      'AWS S3',
      'OCR & AI Integrations',
    ],
  },
  {
    id: 'tooling',
    label: { th: 'Tools & DevOps', en: 'Tools & DevOps' },
    items: [
      'Git',
      'Docker & Docker Compose',
      'ESLint',
      'Jest & Supertest',
      'Vitest & React Testing Library',
      'fast-check',
      'Bitbucket Pipelines',
      'Husky & Commitlint',
    ],
  },
];
