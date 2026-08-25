import type { Project } from '@/types/content';

export const projects: Project[] = [
  {
    slug: 'stock-portfolio-tracker',
    title: 'Stock Portfolio Tracker',
    summary: {
      th: 'เว็บแอปติดตามพอร์ตหุ้นและ ETF สหรัฐฯ สำหรับผู้ลงทุนไทยที่ใช้ Dime แสดงจุดซื้อและต้นทุนเฉลี่ยบนกราฟราคา พร้อม OCR อ่านสลิปและสรุปผลตอบแทนเป็น USD/THB',
      en: 'A US stock and ETF portfolio tracker for Thai Dime investors, with purchase points and average cost on price charts, slip OCR, and USD/THB performance summaries.',
    },
    role: { th: 'Full-Stack Developer', en: 'Full-Stack Developer' },
    tech: [
      'Next.js 14',
      'React 18',
      'TypeScript',
      'Redux Toolkit',
      'Express 4',
      'PostgreSQL',
      'Docker Compose',
      'Lightweight Charts',
    ],
    year: 2026,
    featured: false,
    links: {
      repo: 'https://github.com/PongpakSakul/StockMarket',
    },
  },
  {
    slug: 'inven-store-inventory-operations',
    title: 'Store Inventory Service',
    summary: {
      th: 'ระบบปฏิบัติการจัดการสต็อกสาขาสำหรับ Super App ครอบคลุมการรับสินค้า รับพิเศษ โอนระหว่างสาขา คืนสินค้า ตัดจำหน่าย และเรียกคืนสินค้า โดยเชื่อม frontend กับ BFF และ inventory service แบบโมดูลาร์',
      en: 'A Super App–integrated store inventory operations system covering standard and special receiving, inter-store transfers, returns, write-offs, and product recalls through a modular frontend, BFF, and inventory service.',
    },
    role: { th: 'Full-Stack Developer', en: 'Full-Stack Developer' },
    tech: [
      'React 19',
      'TypeScript',
      'Redux Toolkit',
      'Module Federation',
      'Express',
      'MySQL',
      'AWS'
    ],
    year: 2026,
    featured: true,
  },
];
