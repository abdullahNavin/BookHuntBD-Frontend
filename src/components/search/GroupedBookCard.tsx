"use client";

import { useState } from "react";
import { Bell, ChevronDown, ExternalLink, Heart } from "lucide-react";
import { BookCover } from "@/components/shared/BookCover";
import { PriceBadge } from "@/components/shared/PriceBadge";
import { SiteLogo, getSiteLabel } from "@/components/shared/SiteLogo";
import { getClickOutUrl } from "@/lib/clickout";
import { getContentLanguage } from "@/lib/content-language";
import { safeExternalUrl } from "@/lib/safe-link";
import type { GroupedBook } from "@/lib/group-offers";
import type { BookResult } from "@/types/book";

interface GroupedBookCardProps {
  group: GroupedBook;
  isWishlisted: boolean;
  onWishlistToggle: (book: BookResult) => void;
  onAddAlert: (book: BookResult) => void;
  clickOutsEnabled?: boolean;
}

const INITIAL_OFFERS_VISIBLE = 3;

export function GroupedBookCard({
  group,
  isWishlisted,
  onWishlistToggle,
  onAddAlert,
  clickOutsEnabled = false,
}: GroupedBookCardProps) {
  const [expanded, setExpanded] = useState(false);
  const visibleOffers = expanded ? group.offers : group.offers.slice(0, INITIAL_OFFERS_VISIBLE);
  const hiddenCount = group.offers.length - INITIAL_OFFERS_VISIBLE;

  const metaParts = [group.author, group.format, group.edition, group.publisher].filter(Boolean);

  return (
    <article
      className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4 shadow-[0_12px_30px_-26px_rgba(32,42,36,0.3)] sm:p-5"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <BookCover
          image={group.image}
          site={group.primaryBook.site}
          title={group.title}
          className="h-32 w-24 shrink-0 self-start"
          sizes="96px"
        />

        <div className="min-w-0 flex-1">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <h2
                lang={getContentLanguage(group.title)}
                className="break-words text-base font-semibold leading-snug tracking-[-0.015em] text-[var(--color-text-primary)] sm:text-lg"
              >
                {group.title}
              </h2>
              {metaParts.length > 0 && (
                <p className="mt-1 break-words text-xs text-[var(--color-text-secondary)] sm:text-sm">
                  {metaParts.join(" · ")}
                </p>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => onWishlistToggle(group.primaryBook)}
                aria-pressed={isWishlisted}
                aria-label={isWishlisted ? `Remove ${group.title} from wishlist` : `Save ${group.title} to wishlist`}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition hover:opacity-85"
                style={{
                  borderColor: "var(--color-border)",
                  color: isWishlisted ? "var(--color-danger)" : "var(--color-text-secondary)",
                  backgroundColor: isWishlisted
                    ? "color-mix(in srgb, var(--color-danger) 10%, transparent)"
                    : "var(--color-bg-muted)",
                }}
              >
                <Heart className="h-4 w-4" fill={isWishlisted ? "currentColor" : "none"} aria-hidden="true" />
                <span>{isWishlisted ? "Saved" : "Save"}</span>
              </button>

              <button
                type="button"
                onClick={() => onAddAlert(group.primaryBook)}
                aria-label={`Set price alert for ${group.title}`}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] px-3 text-xs font-semibold text-[var(--color-primary)] transition hover:bg-[var(--color-primary-soft)]"
              >
                <Bell className="h-4 w-4" aria-hidden="true" />
                <span>Set alert</span>
              </button>
            </div>
          </div>

          <div className="mt-4 divide-y divide-[var(--color-border)] rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-muted)]/35">
            {visibleOffers.map((offer) => {
              const storeLabel = getSiteLabel(offer.site);
              const directUrl = safeExternalUrl(offer.affiliateLink) ?? safeExternalUrl(offer.link);
              const storeUrl =
                clickOutsEnabled && offer.id && directUrl
                  ? getClickOutUrl(offer.id, directUrl)
                  : directUrl;
              const isOutOfStock = offer.inStock === false;
              const isLowestInStock =
                group.lowestInStockPrice !== null &&
                !isOutOfStock &&
                offer.price === group.lowestInStockPrice;

              return (
                <div
                  key={`${offer.site}-${offer.link}`}
                  className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 sm:px-4"
                >
                  <div className="flex min-w-0 flex-wrap items-center gap-2">
                    <SiteLogo site={offer.site} />
                    <span
                      className="inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium"
                      style={{
                        backgroundColor:
                          offer.inStock === true
                            ? "var(--color-primary-soft)"
                            : isOutOfStock
                              ? "var(--color-danger-soft)"
                              : "var(--color-bg-muted)",
                        color:
                          offer.inStock === true
                            ? "var(--color-primary)"
                            : isOutOfStock
                              ? "var(--color-danger)"
                              : "var(--color-text-secondary)",
                      }}
                    >
                      {offer.inStock === true ? "In stock" : isOutOfStock ? "Out of stock" : "Check store"}
                    </span>
                    {isLowestInStock && (
                      <span className="inline-flex rounded-full bg-[var(--color-primary)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-on-primary)]">
                        Lowest price
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <PriceBadge price={offer.price} oldPrice={offer.oldPrice} discount={offer.discount} />

                    {storeUrl ? (
                      <a
                        href={storeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${isOutOfStock ? "Check" : "Visit"} ${storeLabel} for ${group.title}`}
                        className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold transition ${
                          isOutOfStock
                            ? "border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-muted)]"
                            : "bg-[var(--color-primary)] text-[var(--color-on-primary)] hover:bg-[var(--color-primary-hover)]"
                        }`}
                      >
                        {isOutOfStock ? "Check" : "Visit"}
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        <span className="sr-only">(opens in a new tab)</span>
                      </a>
                    ) : (
                      <span className="text-xs text-[var(--color-text-muted)]">Link unavailable</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {hiddenCount > 0 && (
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="mt-2.5 inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-[var(--color-primary)] hover:bg-[var(--color-primary-soft)]"
            >
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${expanded ? "rotate-180" : ""}`} aria-hidden="true" />
              {expanded ? "Show fewer stores" : `Show ${hiddenCount} more ${hiddenCount === 1 ? "store" : "stores"}`}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
