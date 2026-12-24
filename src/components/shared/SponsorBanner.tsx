"use client";

import { ExternalLink } from "lucide-react";
import { safeExternalUrl } from "@/lib/safe-link";
import type { SponsorBannerData } from "@/hooks/usePromotions";

interface SponsorBannerProps {
  banner: SponsorBannerData | null | undefined;
  className?: string;
}

export function SponsorBanner({ banner, className = "" }: SponsorBannerProps) {
  if (!banner || !banner.enabled || !banner.imageUrl || !banner.destinationUrl) {
    return null;
  }

  const href = safeExternalUrl(banner.destinationUrl);
  const imageSrc = safeExternalUrl(banner.imageUrl);
  if (!href || !imageSrc) return null;

  return (
    <aside
      aria-label="Sponsored advertisement"
      className={`overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] shadow-[0_12px_30px_-26px_rgba(32,42,36,0.3)] ${className}`}
    >
      <div className="flex items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-bg-muted)]/60 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-text-secondary)]">
        <span>Sponsored</span>
        {banner.title && <span className="truncate font-normal normal-case tracking-normal">{banner.title}</span>}
      </div>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer sponsored"
        className="group relative block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary)]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageSrc}
          alt={banner.altText || banner.title || "Sponsored promotion"}
          className="max-h-48 w-full object-cover transition-opacity group-hover:opacity-95"
          loading="lazy"
        />
        <span className="sr-only">(opens sponsored link in a new tab)</span>
        <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-[var(--color-bg-card)]/90 px-2.5 py-1 text-[11px] font-medium text-[var(--color-text-primary)] shadow-sm backdrop-blur-sm">
          Visit <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </span>
      </a>
    </aside>
  );
}
