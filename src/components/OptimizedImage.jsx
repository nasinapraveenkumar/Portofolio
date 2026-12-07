import { memo } from "react";
import { resolveAssetUrl } from "@/services/api";

const WEBP_STATIC_PATHS = new Set([
  "/profile-photo.png",
  "/profile-photo1.jpg",
  "/hero-bg.jpg",
  "/projects/praveen1.png",
  "/projects/project1.png",
  "/projects/project2.png",
  "/projects/project3.png",
  "/projects/project4.png",
  "/friends/balaji.jpeg",
  "/friends/eswar.jpeg",
  "/friends/manoj.jpeg",
]);

function getStaticWebpPath(src) {
  if (!src || typeof src !== "string") return "";
  if (src.startsWith("/")) {
    if (WEBP_STATIC_PATHS.has(src)) {
      return src.replace(/\.(png|jpe?g)$/i, ".webp");
    }
  }
  return "";
}

/**
 * Renders local static portfolio images with a WebP <source> alongside
 * a compressed PNG/JPEG fallback, plus explicit sizing and loading hints.
 */
export const OptimizedImage = memo(function OptimizedImage({
  src,
  alt = "",
  className = "",
  width,
  height,
  priority = false,
  loading = "lazy",
  decoding = "async",
  sizes,
  ...rest
}) {
  const resolved = resolveAssetUrl(src);
  if (!resolved) return null;

  const webpSrc = getStaticWebpPath(src);
  const imgElement = (
    <img
      src={resolved}
      alt={alt}
      width={width}
      height={height}
      loading={priority ? "eager" : loading}
      decoding={priority ? "sync" : decoding}
      fetchPriority={priority ? "high" : undefined}
      sizes={sizes}
      className={className}
      {...rest}
    />
  );

  if (!webpSrc) {
    return imgElement;
  }

  return (
    <picture className="contents">
      <source srcSet={webpSrc} type="image/webp" sizes={sizes} />
      {imgElement}
    </picture>
  );
});
