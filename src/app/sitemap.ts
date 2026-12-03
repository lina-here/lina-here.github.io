import type { MetadataRoute } from 'next';
import { getFigures, getNavigation } from '@/lib/v2/data';

export const dynamic = 'force-static';

const SITE_URL = 'https://lina-here.github.io';

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = getNavigation().filter((item) => item.type === 'page').map((item) => `${SITE_URL}/${item.target}/`);
  const projects = getFigures().map((figure) => `${SITE_URL}/projects/${figure.slug}/`);
  return [`${SITE_URL}/`, ...pages, ...projects].map((url) => ({ url }));
}
