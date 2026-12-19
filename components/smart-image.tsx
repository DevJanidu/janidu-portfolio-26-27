import Image from "next/image";

interface SmartImageProps {
  src: string;
  alt: string;
  sizes?: string;
  className?: string;
  priority?: boolean;
}

/**
 * Serves local /assets/* files via Next.js Image Optimization (AVIF/WebP + responsive widths),
 * while safely rendering /api/media/* proxy redirects and external URLs without proxy errors.
 */
export function SmartImage({
  src,
  alt,
  sizes = "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw",
  className = "object-cover",
  priority = false,
}: SmartImageProps) {
  const isOptimizableLocal = src.startsWith("/") && !src.startsWith("/api/");

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      unoptimized={!isOptimizableLocal}
      className={className}
    />
  );
}
