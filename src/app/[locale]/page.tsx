import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { pick } from '@/content/helpers';
import { profile } from '@/content/profile';
import AboutSection from '@/features/about/AboutSection';
import ContactSection from '@/features/contact/ContactSection';
import ExperienceSection from '@/features/experience/ExperienceSection';
import HeroSection from '@/features/hero/HeroSection';
import ProjectsSection from '@/features/projects/ProjectsSection';
import SkillsSection from '@/features/skills/SkillsSection';
import { LOCALES, LOCALE_OG, isLocale, type Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/getDictionary';
import { SITE } from '@/lib/site';

interface HomePageProps {
  // Next 16: params เป็น Promise ต้อง await
  params: Promise<{ locale: string }>;
}

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: HomePageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};

  const dict = await getDictionary(locale);
  const url = `${SITE.url}/${locale}`;

  return {
    title: dict.meta.homeTitle,
    description: dict.meta.homeDescription,
    alternates: {
      canonical: url,
      languages: {
        th: `${SITE.url}/th`,
        en: `${SITE.url}/en`,
      },
    },
    openGraph: {
      type: 'website',
      url,
      siteName: SITE.name,
      title: dict.meta.homeTitle,
      description: dict.meta.homeDescription,
      locale: LOCALE_OG[locale],
    },
    twitter: { card: 'summary_large_image' },
  };
}

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const typedLocale: Locale = locale;
  const dict = await getDictionary(typedLocale);

  // JSON-LD จากข้อมูลของเราเองเท่านั้น (ไม่มี input จากผู้ใช้)
  const personSchema = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: pick(profile.name, typedLocale),
    jobTitle: pick(profile.role, typedLocale),
    email: profile.email,
    url: `${SITE.url}/${typedLocale}`,
    sameAs: profile.socials
      .filter((social) => social.href.startsWith('http'))
      .map((social) => social.href),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
      />

      <HeroSection locale={typedLocale} dict={dict.hero} />
      <AboutSection
        locale={typedLocale}
        dict={dict.about}
        presentLabel={dict.experience.present}
      />
      <SkillsSection locale={typedLocale} dict={dict.skills} />
      <ProjectsSection
        locale={typedLocale}
        dict={dict.projects}
        a11y={{ openDemo: dict.a11y.openDemo, openRepo: dict.a11y.openRepo }}
      />
      <ExperienceSection locale={typedLocale} dict={dict.experience} />
      <ContactSection locale={typedLocale} dict={dict.contact} />
    </>
  );
}
