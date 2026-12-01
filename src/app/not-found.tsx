import Link from 'next/link';

export default function NotFound() {
  return (
    <article className="sheet">
      <header className="sheet-head">
        <h1 className="sheet-title">Page not found</h1>
        <p className="sheet-lede">This address has no page. It may have moved when the site was rebuilt.</p>
      </header>
      <p>
        <Link className="pill pill-solid" href="/">
          Go to the front page
        </Link>
      </p>
    </article>
  );
}
