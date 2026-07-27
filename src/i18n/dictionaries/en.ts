import type { Dictionary } from './th';

/** type Dictionary บังคับให้ key ครบตรงกับ th.ts — ถ้าขาด/เกิน build จะไม่ผ่าน */
const en: Dictionary = {
  meta: {
    homeTitle: 'Portfolio | Frontend & Full-Stack Developer',
    homeDescription:
      'Selected work, experience, and skills in modern web development. Built with the Next.js App Router, TypeScript, and Tailwind CSS.',
    ogHeadline: 'Building fast, modern digital experiences',
  },

  a11y: {
    skipToContent: 'Skip to main content',
    mainNav: 'Main navigation',
    socialNav: 'Social links',
    languageNav: 'Select language',
    toggleTheme: 'Toggle light/dark theme',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    openDemo: 'Open live demo of {{name}} (new tab)',
    openRepo: 'Open source code of {{name}} (new tab)',
  },

  nav: {
    home: 'Home',
    about: 'About',
    skills: 'Skills',
    projects: 'Projects',
    experience: 'Experience',
    contact: 'Contact',
    cta: 'Get in touch',
  },

  hero: {
    badge: 'Open to full-time and freelance work',
    headingLead: 'Crafting digital experiences that are',
    headingHighlight: 'modern, fast',
    headingTail: 'and genuinely useful',
    intro:
      'I am a frontend and full-stack developer focused on clean code, flexible architecture, and design that works in practice.',
    ctaProjects: 'View all work',
    ctaContact: "Let's talk",
    statsLabel: 'At a glance',
    stats: {
      experience: 'Years of experience',
      projects: 'Projects delivered',
      technologies: 'Technologies used',
      commitment: 'Commitment to craft',
    },
  },

  about: {
    eyebrow: 'About Me',
    heading: 'About me',
    lead: 'Building quality web applications people enjoy using',
    journeyHeading: 'Career path',
    locationLabel: 'Based in',
  },

  skills: {
    eyebrow: 'Skills & Expertise',
    heading: 'Skills and tooling',
    intro: 'From frontend UI to backend APIs and deployment.',
  },

  projects: {
    eyebrow: 'Featured Projects',
    heading: 'Selected work',
    intro: 'A few projects that show how I approach problems and structure code.',
    featuredBadge: 'Featured',
    empty: 'No published projects yet.',
    viewDemo: 'Live demo',
    viewCode: 'Source code',
    roleLabel: 'Role',
  },

  experience: {
    eyebrow: 'Experience',
    heading: 'Work experience',
    intro: 'Roles and responsibilities I have taken on.',
    present: 'Present',
    empty: 'No experience listed yet.',
  },

  contact: {
    eyebrow: 'Get In Touch',
    heading: 'Have a role or project in mind?',
    intro:
      'Open to full-time roles, freelance projects, and technical consulting. Send over the details and we can talk.',
    infoHeading: 'Contact details',
    emailLabel: 'Email',
    locationLabel: 'Location',
    statusLabel: 'Status',
    statusAvailable: 'Available for work',
    statusBusy: 'Not taking new work',
    formHeading: 'Send a message',
    form: {
      name: 'Your name',
      namePlaceholder: 'Jane Doe',
      email: 'Email',
      emailPlaceholder: 'you@example.com',
      message: 'Message',
      messagePlaceholder: 'Tell me about the project or what you need help with.',
      submit: 'Send message',
      submitting: 'Sending...',
      success: 'Message sent. Thanks for reaching out — I will reply as soon as I can.',
      error: 'Could not send the message. Please try again or email me directly.',
      rateLimited: 'Too many messages in a short time. Please wait a moment and try again.',
      errors: {
        required: 'This field is required.',
        invalidEmail: 'Please enter a valid email address.',
        tooShort: 'Message is too short (at least 10 characters).',
        tooLong: 'Message is too long.',
      },
    },
  },

  footer: {
    tagline: 'Built with the Next.js App Router and Tailwind CSS',
    rights: '© {{year}} All rights reserved',
    backToTop: 'Back to top',
  },

  notFound: {
    heading: 'Page not found',
    description: 'The link may have changed or been removed.',
    backHome: 'Back to home',
  },
};

export default en;
