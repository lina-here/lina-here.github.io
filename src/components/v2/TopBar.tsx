import Link from 'next/link';
import { getFigures, getNavigation, getSite } from '@/lib/v2/data';

export default function TopBar() {
  const site = getSite();
  const textLinks = getNavigation().filter((item) => item.target !== 'projects');
  const projectCount = getFigures().length;
  return (
    <header className="topbar">
      <Link href="/" className="wordmark">
        {site.site.title}
      </Link>
      <nav aria-label="Main">
        <ul className="topnav">
          {textLinks.map((item) => (
            <li key={item.href} className="topnav-text">
              <Link href={`/${item.target}/`} className="topnav-link">
                {item.title}
              </Link>
            </li>
          ))}
          {site.social.linkedin && (
            <li className="topnav-text">
              <a href={site.social.linkedin} className="topnav-link" target="_blank" rel="noopener noreferrer">
                LinkedIn
              </a>
            </li>
          )}
          <li>
            <Link href="/projects/" className="pill">
              Projects <span className="pill-count">{projectCount}</span>
            </Link>
          </li>
          <li>
            {/* plain <a>: on the home page HomeSheets intercepts it and opens the Info sheet */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/#info" data-open="info" className="pill pill-solid">
              Info
            </a>
          </li>
        </ul>
      </nav>
    </header>
  );
}
