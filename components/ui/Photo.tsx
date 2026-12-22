"use client";

import { useState } from "react";
import Image from "next/image";
import type { SiteImage } from "@/lib/images";
import { cn } from "@/lib/format";

interface PhotoProps {
  image: SiteImage;
  /** Responsive `sizes` hint for next/image (fill mode). */
  sizes: string;
  className?: string;
  imgClassName?: string;
  /** Above-the-fold images: load eagerly (and with high priority unless `priority` is false). */
  eager?: boolean;
  /** Fetch priority for eager images. Keep true only for the page's main (LCP) image. Defaults to `eager`. */
  priority?: boolean;
  /** Decorative: hide from screen readers (alt=""). */
  decorative?: boolean;
}

/** Uploaded (data:/blob:) and admin-pasted external URLs can't go through the image optimizer's host allowlist. */
function needsUnoptimized(src: string) {
  // Uploaded files are served by the backend through the /api proxy.
  if (src.startsWith("/api/")) return true;
  if (src.startsWith("/")) return false;
  if (src.startsWith("data:") || src.startsWith("blob:")) return true;
  try {
    // Allowed in next.config.ts images.remotePatterns, so the optimizer can resize them.
    const host = new URL(src).hostname;
    return host !== "images.unsplash.com" && host !== "res.cloudinary.com";
  } catch {
    return true;
  }
}

/** Cover-fit photo filling its (positioned) wrapper. If it fails to load, its `fallback` is shown instead. */
export function Photo({ image, sizes, className, imgClassName, eager, priority = eager, decorative }: PhotoProps) {
  const [failed, setFailed] = useState<string[]>([]);
  let shown = image;
  while (shown.fallback && failed.includes(shown.src)) shown = shown.fallback;

  return (
    <div className={cn("relative overflow-hidden bg-surface-2", className)}>
      <Image
        key={shown.src}
        src={shown.src}
        alt={decorative ? "" : shown.alt}
        fill
        sizes={sizes}
        unoptimized={needsUnoptimized(shown.src)}
        onError={() => setFailed((f) => (f.includes(shown.src) ? f : [...f, shown.src]))}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager && priority ? "high" : undefined}
        className={cn("object-cover", imgClassName)}
      />
    </div>
  );
}
