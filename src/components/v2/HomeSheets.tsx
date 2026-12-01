'use client';

// Opens <dialog id=X> sheets from [data-open=X] / href="/#X" links, closes on [data-close] or backdrop click.
import { useEffect } from 'react';

export default function HomeSheets() {
  useEffect(() => {
    const open = (id: string) => {
      const dialog = document.getElementById(id);
      if (dialog instanceof HTMLDialogElement && !dialog.open) dialog.showModal();
    };

    const onClick = (event: MouseEvent) => {
      const target = event.target as Element;
      const opener = target.closest<HTMLElement>('[data-open]');
      if (opener?.dataset.open) {
        event.preventDefault();
        open(opener.dataset.open);
        return;
      }
      const closer = target.closest('[data-close]');
      const dialog = target.closest('dialog');
      if (closer && dialog) dialog.close();
      else if (target instanceof HTMLDialogElement) target.close();
    };

    document.addEventListener('click', onClick);
    if (window.location.hash.length > 1) open(window.location.hash.slice(1));
    return () => document.removeEventListener('click', onClick);
  }, []);

  return null;
}
