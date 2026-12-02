import type { Metadata, Viewport } from 'next';
import { IBM_Plex_Mono, Newsreader } from 'next/font/google';
import './globals.css';
import TopBar from '@/components/v2/TopBar';
import SiteFooter from '@/components/v2/SiteFooter';
import { getSite } from '@/lib/v2/data';

// Fonts self-hosted at build (docs/v2-design.md D4).
const serif = Newsreader({ subsets: ['latin'], style: ['normal', 'italic'], variable: '--font-serif', display: 'swap' });
const mono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
});

const SITE_URL = 'https://lina-here.github.io';

export async function generateMetadata(): Promise<Metadata> {
  const config = getSite();
  return {
    metadataBase: new URL(SITE_URL),
    // link-preview name (Lina 2026-12-02)
    title: { default: `${config.site.title}, innovation and communication`, template: `%s | ${config.site.title}, innovation and communication` },
    description: config.site.description,
    authors: [{ name: config.author.name }],
    icons: { icon: config.site.favicon },
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: SITE_URL,
      title: `${config.site.title}, innovation and communication`,
      description: config.site.description,
      siteName: config.site.title,
      images: [{ url: '/projects/patent-atlas.png', width: 1600, height: 900 }],
    },
  };
}

export const viewport: Viewport = { themeColor: '#430c0f' };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${serif.variable} ${mono.variable}`}>
      <body>
        <a className="skip-link" href="#content">
          Skip to content
        </a>
        <TopBar />
        <main id="content">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
