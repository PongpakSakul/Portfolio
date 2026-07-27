import type { Profile } from '@/types/content';

// TODO: แก้ค่าทั้งหมดในไฟล์นี้เป็นข้อมูลจริงของคุณ
export const profile: Profile = {
  name: {
    th: 'ชื่อ นามสกุล',
    en: 'Your Name',
  },
  role: {
    th: 'Frontend & Full-Stack Developer',
    en: 'Frontend & Full-Stack Developer',
  },
  bio: {
    th: [
      'ผมเริ่มเขียนโค้ดจากความอยากเปลี่ยนไอเดียให้เป็นผลิตภัณฑ์ที่ใช้งานได้จริง ปัจจุบันทำงานกับ React, Next.js และ TypeScript เป็นหลัก',
      'นอกจากงานเขียนโค้ด ผมให้ความสำคัญกับ UI/UX ความปลอดภัย และประสิทธิภาพการโหลดหน้าเว็บ เพื่อให้โปรเจกต์พร้อมขยายต่อในอนาคต',
    ],
    en: [
      'I started coding because I wanted to turn ideas into products people actually use. These days I work mainly with React, Next.js, and TypeScript.',
      'Beyond writing code, I care about UI/UX, security, and page performance so that projects stay maintainable as they grow.',
    ],
  },
  location: {
    th: 'กรุงเทพมหานคร, ประเทศไทย',
    en: 'Bangkok, Thailand',
  },
  email: 'you@example.com',
  isAvailableForWork: true,
  stats: {
    experience: '3+',
    projects: '15+',
    technologies: '10+',
    commitment: '100%',
  },
  socials: [
    { id: 'github', label: 'GitHub', href: 'https://github.com/your-username' },
    { id: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/your-username' },
    { id: 'email', label: 'Email', href: 'mailto:you@example.com' },
  ],
};
