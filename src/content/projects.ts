import type { Project } from '@/types/content';

// TODO: แทนที่ด้วยผลงานจริง — เพิ่ม/ลบได้ที่ไฟล์นี้ที่เดียว ไม่ต้องแก้ component
export const projects: Project[] = [
  {
    slug: 'ecommerce-micro-frontend',
    title: 'E-Commerce Micro-Frontend Platform',
    summary: {
      th: 'แพลตฟอร์มอีคอมเมิร์ซที่รองรับผู้ใช้พร้อมกันจำนวนมาก ออกแบบด้วยสถาปัตยกรรม Micro-Frontend พร้อมระบบตะกร้าและการชำระเงิน',
      en: 'High-traffic e-commerce platform built on a micro-frontend architecture with cart and checkout flows.',
    },
    role: { th: 'Frontend Developer', en: 'Frontend Developer' },
    tech: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Stripe'],
    year: 2025,
    featured: true,
    links: {
      demo: 'https://example.com',
      repo: 'https://github.com/your-username/ecommerce-platform',
    },
  },
  {
    slug: 'ai-task-manager',
    title: 'AI-Powered Task Manager',
    summary: {
      th: 'แอปบริหารงานสำหรับทีมพัฒนา ซิงค์ข้อมูลแบบเรียลไทม์ พร้อมผู้ช่วย AI ช่วยจัดลำดับความสำคัญของงาน',
      en: 'Team task manager with real-time sync and an AI assistant that helps prioritise work.',
    },
    role: { th: 'Full-Stack Developer', en: 'Full-Stack Developer' },
    tech: ['React', 'Node.js', 'PostgreSQL', 'Socket.IO'],
    year: 2024,
    featured: true,
    links: {
      repo: 'https://github.com/your-username/ai-task-manager',
    },
  },
  {
    slug: 'crypto-analytics-dashboard',
    title: 'Crypto Analytics Dashboard',
    summary: {
      th: 'แดชบอร์ดวิเคราะห์ราคาสินทรัพย์ดิจิทัลแบบเรียลไทม์ ปรับแต่ง widget ได้ และรองรับโหมดมืด',
      en: 'Real-time crypto analytics dashboard with configurable widgets and dark mode support.',
    },
    role: { th: 'Frontend Developer', en: 'Frontend Developer' },
    tech: ['Next.js', 'Tailwind CSS', 'WebSocket', 'Chart.js'],
    year: 2024,
    featured: true,
    links: {
      demo: 'https://example.com',
    },
  },
];
