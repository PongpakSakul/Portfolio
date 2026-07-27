import type { SkillGroup } from '@/types/content';

// TODO: ปรับให้ตรงกับทักษะจริง — ชื่อเทคโนโลยีไม่ต้องแปล
export const skillGroups: SkillGroup[] = [
  {
    id: 'frontend',
    label: { th: 'Frontend Development', en: 'Frontend Development' },
    items: [
      'Next.js (App Router)',
      'React 19',
      'TypeScript',
      'Tailwind CSS v4',
      'HTML5 / CSS3',
      'Zustand',
    ],
  },
  {
    id: 'backend',
    label: { th: 'Backend & Databases', en: 'Backend & Databases' },
    items: ['Node.js', 'Express', 'PostgreSQL', 'MongoDB', 'REST API', 'Prisma'],
  },
  {
    id: 'tooling',
    label: { th: 'Tools & DevOps', en: 'Tools & DevOps' },
    items: ['Git & GitHub', 'Docker', 'Vercel', 'Figma', 'CI/CD', 'Postman'],
  },
];
