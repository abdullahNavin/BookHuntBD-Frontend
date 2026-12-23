"use client";

import { Heart, ExternalLink, Bell } from "lucide-react";
import { PriceBadge } from "@/components/shared/PriceBadge";
import { SiteLogo } from "@/components/shared/SiteLogo";
import { BookCover } from "@/components/shared/BookCover";
import { safeExternalUrl } from "@/lib/safe-link";
import { getClickOutUrl } from "@/lib/clickout";
import { getContentLanguage } from "@/lib/content-language";

interface BookCardProps {
  title: string;
  author?: string;
  publisher?: string;
  site: string;
  price: number;
  oldPrice?: number;
  discount?: number;
  inStock?: boolean | null;
  image?: string;
  link: string;
  affiliateLink?: string;
  isWishlisted?: boolean;
  onWishlist?: () => void;
  onAlert?: () => void;
  id?: string;
  listingId?: string;
  clickOutsEnabled?: boolean;
}

export function BookCard({
  title,
  author,
  publisher,
  site,
  price,
  oldPrice,
  discount,
  inStock,
  image,
  link,
  affiliateLink,
  isWishlisted = false,
  onWishlist,
  onAlert,
  id,
  listingId,
  clickOutsEnabled = false,
}: BookCardProps) {
  const directStoreUrl = safeExternalUrl(affiliateLink) ?? safeExternalUrl(link);
  const storeUrl = clickOutsEnabled && listingId && directStoreUrl
    ? getClickOutUrl(listingId, directStoreUrl)
    : directStoreUrl;

  return (
    <article
      className="group rounded-2xl border p-4 flex flex-col gap-3 shadow-[0_12px_30px_-26px_rgba(32,42,36,0.3)] transition duration-200 hover:-translate-y-0.5 hover:border-[var(--color-border)] hover:shadow-[0_18px_38px_-26px_rgba(32,42,36,0.35)]"
      style={{
        backgroundColor: "var(--color-bg-card)",
        borderColor: "var(--color-border)",
      }}
      id={id}
    >
      <BookCover image={image} site={site} title={title} className="h-48 w-full sm:h-52" sizes="(max-width: 768px) 100vw, 300px" />

      {/* Title + meta */}
      <div className="flex-1 space-y-1">
        <h3
          lang={getContentLanguage(title)}
          className="line-clamp-2 break-words text-[0.94rem] font-semibold leading-snug tracking-[-0.015em]"
          style={{ color: "var(--color-text-primary)" }}
        >
          {title}
        </h3>
        {(author || publisher) && (
          <p className="text-xs truncate" style={{ color: "var(--color-text-muted)" }}>
            {author && <span lang={getContentLanguage(author)}>{author}</span>}
            {author && publisher && <span> · </span>}
            {publisher && <span lang={getContentLanguage(publisher)}>{publisher}</span>}
          </p>
        )}
        <SiteLogo site={site} />
        <span
          className="inline-flex rounded-full px-2 py-1 text-[0.68rem] font-medium"
          style={{
            backgroundColor: inStock === true ? "var(--color-primary-soft)" : inStock === false ? "var(--color-danger-soft)" : "var(--color-bg-muted)",
            color: inStock === true ? "var(--color-primary)" : inStock === false ? "var(--color-danger)" : "var(--color-text-muted)",
          }}
        >
          {inStock === true ? "In stock" : inStock === false ? "Out of stock" : "Availability unconfirmed"}
        </span>
      </div>

      <div className="border-t pt-3" style={{ borderColor: "var(--color-border)" }}>
        <PriceBadge price={price} oldPrice={oldPrice} discount={discount} />
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        {storeUrl ? (
          <a
            href={storeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-medium transition-opacity hover:opacity-90"
            style={{ backgroundColor: "var(--color-primary)", color: "var(--color-on-primary)" }}
          >
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
            Visit store
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        ) : (
          <span className="flex-1 py-2 text-center text-xs text-[var(--color-text-secondary)]">Link unavailable</span>
        )}
        {onWishlist && (
          <button
            type="button"
            onClick={onWishlist}
            aria-pressed={isWishlisted}
            aria-label={isWishlisted ? `Remove ${title} from wishlist` : `Save ${title} to wishlist`}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border transition-colors hover:opacity-80"
            style={{
              borderColor: "var(--color-border)",
              color: isWishlisted ? "var(--color-danger)" : "var(--color-text-muted)",
              backgroundColor: isWishlisted
                ? "color-mix(in srgb, var(--color-danger) 10%, transparent)"
                : "var(--color-bg-muted)",
            }}
          >
            <Heart
              className="w-4 h-4"
              fill={isWishlisted ? "currentColor" : "none"}
              aria-hidden="true"
            />
          </button>
        )}
        {onAlert && (
          <button
            type="button"
            onClick={onAlert}
            aria-label={`Set a price alert for ${title}`}
            className="flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition hover:bg-[var(--color-primary-soft)]"
            style={{ borderColor: "var(--color-border)", color: "var(--color-primary)", backgroundColor: "var(--color-bg-card)" }}
          >
            <Bell className="h-4 w-4" aria-hidden="true" />
            <span className="hidden min-[390px]:inline">Alert</span>
          </button>
        )}
      </div>
    </article>
  );
}
