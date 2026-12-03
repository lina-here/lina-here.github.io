import { getPageConfig } from '@/lib/content';
import { getSite } from '@/lib/v2/data';
import type { TextPageConfig } from '@/types/page';

export default function SiteFooter() {
  const site = getSite();
  const cv = getPageConfig<TextPageConfig>('cv');
  return (
    <footer className="site-footer">
      <ul className="footer-links">
        {site.social.email && (
          <li>
            <a href={`mailto:${site.social.email}`}>{site.social.email}</a>
          </li>
        )}
        {site.social.linkedin && (
          <li>
            <a href={site.social.linkedin} target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
          </li>
        )}
        {cv?.download_url && (
          <li>
            <a href={cv.download_url}>{cv.download_label ?? 'Download CV'}</a>
          </li>
        )}
      </ul>
      {/* no location here (Lina 2026-12-02) */}
      {site.site.last_updated && <p className="footer-meta">Updated {site.site.last_updated}</p>}
    </footer>
  );
}
