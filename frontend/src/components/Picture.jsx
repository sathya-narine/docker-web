/**
 * Responsive, accessible image.
 *  - `alt` is required: describe what the photo shows (WCAG 1.1.1).
 *    Pass alt="" only for purely decorative images.
 *  - width/height prevent layout shift while loading.
 *  - srcset lets phones download the smaller file.
 */
export default function Picture({ img, sizes = '100vw', eager = false, className }) {
  const { name, small, large, width, height, alt } = img;
  return (
    <img
      className={className}
      src={`/images/${name}-${small}.webp`}
      srcSet={`/images/${name}-${small}.webp ${small}w, /images/${name}-${large}.webp ${large}w`}
      sizes={sizes}
      width={width}
      height={height}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={eager ? 'high' : undefined}
    />
  );
}
