import { withBasePath } from '../lib/base-path';
import { imageUrl, type SiteImage } from '../content/images';

const SMALL_MEDIA = '(max-width: 899px)';
const formats = [
  ['avif', 'image/avif'],
  ['webp', 'image/webp'],
] as const;

function srcSet(image: SiteImage, format: 'avif' | 'webp') {
  return image.widths
    .map((w) => `${withBasePath(imageUrl(image, w, format))} ${w}w`)
    .join(', ');
}

type PictureProps = {
  image: SiteImage;
  small?: SiteImage;
  // Replaces image.sizes on the main sources, for a slot the image's own
  // sizes do not describe. The small sources keep small.sizes.
  sizes?: string;
  className?: string;
};

export function Picture({ image, small, sizes, className }: PictureProps) {
  return (
    <picture className={className}>
      {small &&
        formats.map(([format, type]) => (
          <source
            key={`small-${format}`}
            media={SMALL_MEDIA}
            type={type}
            srcSet={srcSet(small, format)}
            sizes={small.sizes}
            width={small.width}
            height={small.height}
          />
        ))}
      {formats.map(([format, type]) => (
        <source
          key={format}
          type={type}
          srcSet={srcSet(image, format)}
          sizes={sizes ?? image.sizes}
        />
      ))}
      <img
        src={withBasePath(imageUrl(image, image.widths[0], 'webp'))}
        width={image.width}
        height={image.height}
        alt={image.alt}
        loading="lazy"
        decoding="async"
      />
    </picture>
  );
}
