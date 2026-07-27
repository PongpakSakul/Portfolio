import type { MetadataRoute } from 'next';
import { LOCALES } from '@/i18n/config';
import { SITE } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return LOCALES.map((locale) => ({
    url: `${SITE.url}/${locale}`,
    lastModified,
    changeFrequency: 'monthly',
    priority: 1,
    alternates: {
      languages: Object.fromEntries(
        LOCALES.map((alternate) => [alternate, `${SITE.url}/${alternate}`]),
      ),
    },
  }));
}
