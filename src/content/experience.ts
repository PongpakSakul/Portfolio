import type { ExperienceItem } from '@/types/content';

// TODO: แทนที่ด้วยประวัติการทำงานจริง — เรียงจากใหม่ไปเก่า
export const experience: ExperienceItem[] = [
  {
    id: 'senior-frontend-2024',
    company: 'Example Tech Co., Ltd.',
    position: { th: 'Senior Frontend Engineer', en: 'Senior Frontend Engineer' },
    startDate: '2024-01',
    endDate: null,
    summary: {
      th: [
        'พัฒนาเว็บแอปพลิเคชันด้วย Next.js App Router และวางโครงสร้างโค้ดให้ทีมใช้ร่วมกัน',
        'ปรับปรุงเวลาโหลดหน้าหลักลงประมาณ 45% ด้วยการย้าย logic ไปฝั่ง server',
      ],
      en: [
        'Built web applications with the Next.js App Router and set up shared code conventions for the team.',
        'Cut homepage load time by ~45% by moving logic to the server.',
      ],
    },
    tech: ['Next.js', 'TypeScript', 'Tailwind CSS'],
  },
  {
    id: 'fullstack-2022',
    company: 'Example Digital Studio',
    position: { th: 'Full-Stack Developer', en: 'Full-Stack Developer' },
    startDate: '2022-03',
    endDate: '2023-12',
    summary: {
      th: [
        'สร้าง REST API ด้วย Node.js และ PostgreSQL รองรับงานหน้าร้านหลายสาขา',
        'ดูแลงานหน้าบ้านด้วย React ตั้งแต่ออกแบบ component จนถึง deploy',
      ],
      en: [
        'Built REST APIs with Node.js and PostgreSQL serving multi-branch retail operations.',
        'Owned the React frontend from component design through deployment.',
      ],
    },
    tech: ['React', 'Node.js', 'PostgreSQL', 'Docker'],
  },
];
