"use client";

import { useState } from "react";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { safeMediaOrLinkUrl } from "@/lib/safe-link";
import type { SponsorBannerData } from "@/hooks/usePromotions";

interface SponsorBannerProps {
  banner: SponsorBannerData | null | undefined;
  className?: string;
}

export function SponsorBanner({ banner, className = "" }: SponsorBannerProps) {
  const [imageErrorUrl, setImageErrorUrl] = useState<string | null>(null);

  if (!banner || !banner.enabled || !banner.imageUrl || !banner.destinationUrl) {
    return null;
  }

  const href = safeMediaOrLinkUrl(banner.destinationUrl);
  const imageSrc = safeMediaOrLinkUrl(banner.imageUrl);
  if (!href || !imageSrc) return null;

  const isInternal = href.startsWith("/");
  const imageFailed = imageErrorUrl === imageSrc;

  const content = (
    <div className="relative">
      {!imageFailed ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={imageSrc}
          alt={banner.altText || banner.title || "Sponsored promotion"}
          onError={() => setImageErrorUrl(imageSrc)}
          className="max-h-56 w-full object-cover transition-opacity group-hover:opacity-95"
        />
      ) : (
        <div className="flex min-h-24 items-center justify-between gap-4 px-5 py-4">
          <p className="text-sm font-semibold text-[var(--color-text-primary)]">
            {banner.title || banner.altText || "Sponsored promotion"}
          </p>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-[var(--color-primary)] px-3 py-2 text-xs font-semibold text-[var(--color-on-primary)]">
            Visit <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </div>
      )}
      {!imageFailed && (
        <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-[var(--color-bg-card)]/90 px-2.5 py-1 text-[11px] font-medium text-[var(--color-text-primary)] shadow-sm backdrop-blur-sm">
          Visit <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </span>
      )}
    </div>
  );

  return (
    <aside
      aria-label="Sponsored advertisement"
      className={`overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] shadow-[0_12px_30px_-26px_rgba(32,42,36,0.3)] ${className}`}
    >
      <div className="flex items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-bg-muted)]/60 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-text-secondary)]">
        <span>Sponsored</span>
        {banner.title && <span className="truncate font-normal normal-case tracking-normal">{banner.title}</span>}
      </div>
      {isInternal ? (
        <Link
          href={href}
          className="group relative block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary)]"
        >
          {content}
        </Link>
      ) : (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer sponsored"
          className="group relative block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary)]"
        >
          {content}
          <span className="sr-only">(opens sponsored link in a new tab)</span>
        </a>
      )}
    </aside>
  );
}
