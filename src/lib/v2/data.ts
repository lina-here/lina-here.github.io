// v2 data access: content/*.toml|md stay the only source of facts (docs/v2-design.md D1).
import { getConfig } from '@/lib/config';
import { getMarkdownContent, getPageConfig } from '@/lib/content';
import type { CardItem, CardPageConfig } from '@/types/page';

export interface Figure extends CardItem {
  slug: string;
  number: number;
}

export function slugify(title: string): string {
  return title
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function getSite() {
  return getConfig();
}

/** Projects in content order; Fig. 1 = first item (Patent Atlas, flagship). */
export function getFigures(): Figure[] {
  const projects = getPageConfig<CardPageConfig>('projects');
  return (projects?.items ?? []).map((item, index) => ({
    ...item,
    slug: slugify(item.title),
    number: index + 1,
  }));
}

/** First paragraph of bio.md = the (57) abstract on the front page. */
export function getAbstract(): string {
  const bio = getMarkdownContent('bio.md');
  return bio.split(/\n\s*\n/).find((block) => block.trim() && !block.startsWith('#'))?.trim() ?? '';
}

export function getInterests(): string[] {
  const about = getPageConfig<{ profile?: { research_interests?: string[] } }>('about');
  return about?.profile?.research_interests ?? [];
}

/** Every page the site builds: config navigation without the home entry. */
export function getNavigation() {
  return getSite().navigation.filter((item) => item.href !== '/');
}

/** Pages shown in menus (top bar, Info): navigation without entries marked `hidden = true` (page still built). */
export function getMenu() {
  return getNavigation().filter((item) => !item.hidden);
}
