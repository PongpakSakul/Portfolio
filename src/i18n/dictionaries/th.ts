/**
 * ต้นแบบของ key ทั้งหมด (source of truth)
 * เพิ่ม key ที่นี่แล้ว en.ts จะคอมไพล์ไม่ผ่านจนกว่าจะเพิ่มให้ครบ
 */
const th = {
  meta: {
    homeTitle: 'พอร์ตโฟลิโอ | Frontend & Full-Stack Developer',
    homeDescription:
      'รวมผลงาน ประสบการณ์ และทักษะการพัฒนาเว็บแอปพลิเคชัน สร้างด้วย Next.js App Router, TypeScript และ Tailwind CSS',
    ogHeadline: 'สร้างประสบการณ์ดิจิทัลที่ทันสมัยและรวดเร็ว',
  },

  a11y: {
    skipToContent: 'ข้ามไปที่เนื้อหาหลัก',
    mainNav: 'เมนูหลัก',
    socialNav: 'ช่องทางติดต่อ',
    languageNav: 'เลือกภาษา',
    toggleTheme: 'สลับธีมสว่าง/มืด',
    openMenu: 'เปิดเมนู',
    closeMenu: 'ปิดเมนู',
    openDemo: 'เปิดตัวอย่างเว็บของ {{name}} (แท็บใหม่)',
    openRepo: 'เปิดซอร์สโค้ดของ {{name}} (แท็บใหม่)',
  },

  nav: {
    home: 'หน้าหลัก',
    about: 'เกี่ยวกับฉัน',
    skills: 'ทักษะ',
    projects: 'ผลงาน',
    experience: 'ประสบการณ์',
    contact: 'ติดต่อ',
    cta: 'ติดต่อร่วมงาน',
  },

  hero: {
    badge: 'เปิดรับงานประจำและงานฟรีแลนซ์',
    headingLead: 'สร้างสรรค์ประสบการณ์ดิจิทัลที่',
    headingHighlight: 'ทันสมัย รวดเร็ว',
    headingTail: 'และตอบโจทย์ผู้ใช้',
    intro:
      'ผมเป็น Frontend & Full-Stack Developer ที่ให้ความสำคัญกับโค้ดที่สะอาด สถาปัตยกรรมที่ยืดหยุ่น และดีไซน์ที่ใช้งานได้จริง',
    ctaProjects: 'ดูผลงานทั้งหมด',
    ctaContact: 'พูดคุยโปรเจกต์',
    statsLabel: 'ตัวเลขโดยสรุป',
    stats: {
      experience: 'ปีของประสบการณ์',
      projects: 'โปรเจกต์ที่ส่งมอบ',
      technologies: 'เทคโนโลยีที่ใช้งาน',
      commitment: 'ความตั้งใจในงาน',
    },
  },

  about: {
    eyebrow: 'About Me',
    heading: 'เกี่ยวกับฉัน',
    lead: 'มุ่งพัฒนาเว็บแอปพลิเคชันที่มีคุณภาพ และผู้ใช้ประทับใจ',
    journeyHeading: 'เส้นทางการทำงาน',
    locationLabel: 'ทำงานอยู่ที่',
  },

  skills: {
    eyebrow: 'Skills & Expertise',
    heading: 'ทักษะและเครื่องมือที่ใช้',
    intro: 'ครอบคลุมตั้งแต่ Frontend UI ไปจนถึง Backend API และการ deploy',
  },

  projects: {
    eyebrow: 'Featured Projects',
    heading: 'ผลงานที่คัดสรร',
    intro: 'ตัวอย่างโปรเจกต์ที่สะท้อนวิธีคิดในการแก้ปัญหาและคุณภาพของโค้ด',
    featuredBadge: 'ผลงานเด่น',
    empty: 'ยังไม่มีผลงานที่เผยแพร่',
    viewDemo: 'ดูตัวอย่าง',
    viewCode: 'ซอร์สโค้ด',
    roleLabel: 'บทบาท',
  },

  experience: {
    eyebrow: 'Experience',
    heading: 'ประสบการณ์ทำงาน',
    intro: 'ตำแหน่งและขอบเขตงานที่เคยรับผิดชอบ',
    present: 'ปัจจุบัน',
    empty: 'ยังไม่มีข้อมูลประสบการณ์',
  },

  contact: {
    eyebrow: 'Get In Touch',
    heading: 'พร้อมร่วมงาน หรือมีโปรเจกต์ที่น่าสนใจ?',
    intro:
      'เปิดรับทั้งงานประจำ งานฟรีแลนซ์ และการให้คำปรึกษาด้านเทคนิค ส่งรายละเอียดมาคุยกันได้เลย',
    infoHeading: 'ข้อมูลติดต่อ',
    emailLabel: 'อีเมล',
    locationLabel: 'สถานที่',
    statusLabel: 'สถานะ',
    statusAvailable: 'เปิดรับงาน',
    statusBusy: 'ยังไม่รับงานใหม่',
    formHeading: 'ส่งข้อความ',
    form: {
      name: 'ชื่อของคุณ',
      namePlaceholder: 'สมชาย ใจดี',
      email: 'อีเมล',
      emailPlaceholder: 'you@example.com',
      message: 'ข้อความ',
      messagePlaceholder: 'เล่ารายละเอียดโปรเจกต์หรือสิ่งที่อยากปรึกษา',
      submit: 'ส่งข้อความ',
      submitting: 'กำลังส่ง...',
      success: 'ส่งข้อความเรียบร้อย ขอบคุณที่ติดต่อมา จะตอบกลับโดยเร็วที่สุด',
      error: 'ส่งข้อความไม่สำเร็จ กรุณาลองใหม่อีกครั้ง หรือติดต่อทางอีเมลโดยตรง',
      rateLimited: 'ส่งข้อความถี่เกินไป กรุณารอสักครู่แล้วลองอีกครั้ง',
      errors: {
        required: 'กรุณากรอกข้อมูลนี้',
        invalidEmail: 'รูปแบบอีเมลไม่ถูกต้อง',
        tooShort: 'ข้อความสั้นเกินไป (อย่างน้อย 10 ตัวอักษร)',
        tooLong: 'ข้อความยาวเกินกำหนด',
      },
    },
  },

  footer: {
    tagline: 'สร้างด้วย Next.js App Router และ Tailwind CSS',
    rights: '© {{year}} สงวนลิขสิทธิ์',
    backToTop: 'กลับสู่ด้านบน',
  },

  notFound: {
    heading: 'ไม่พบหน้าที่คุณกำลังหา',
    description: 'ลิงก์อาจถูกเปลี่ยนหรือถูกลบไปแล้ว',
    backHome: 'กลับหน้าแรก',
  },
};

// ไม่ใช้ `as const` เพราะจะทำให้ type เป็น string literal แล้ว en.ts ต้องใส่ข้อความเหมือนกันเป๊ะ
export type Dictionary = typeof th;

export default th;
