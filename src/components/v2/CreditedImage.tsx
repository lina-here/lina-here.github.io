// An image with its credit printed on it, bottom right (Lina 2026-12-02: credit belongs on the image, not in the field list).
interface CreditedImageProps {
  src: string;
  alt: string;
  credit?: string;
  className?: string;
  width?: number;
  height?: number;
  lazy?: boolean;
}

export default function CreditedImage({ src, alt, credit, className, width = 1600, height = 900, lazy = false }: CreditedImageProps) {
  const label = credit?.replace(/^(Credits?|Photo):\s*/i, '');
  return (
    <figure className={`credited${className ? ` ${className}` : ''}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} width={width} height={height} loading={lazy ? 'lazy' : undefined} />
      {label && <figcaption className="image-credit">Image: {label}</figcaption>}
    </figure>
  );
}
