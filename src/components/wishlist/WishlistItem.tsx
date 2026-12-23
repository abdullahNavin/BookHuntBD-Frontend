"use client";

import { ExternalLink, Trash2, Loader2 } from "lucide-react";
import { PriceBadge } from "@/components/shared/PriceBadge";
import { SiteLogo } from "@/components/shared/SiteLogo";
import { BookCover } from "@/components/shared/BookCover";
import { safeExternalUrl } from "@/lib/safe-link";
import type { WishlistItem as WishlistItemType } from "@/types/wishlist";
import { useRemoveFromWishlist } from "@/hooks/useWishlist";
import { formatCheckedAt } from "@/lib/format";
import { useApiCapabilities } from "@/hooks/useApiCapabilities";
import { getClickOutUrl } from "@/lib/clickout";
import { getContentLanguage } from "@/lib/content-language";

interface WishlistItemProps {
  item: WishlistItemType;
}

export function WishlistItem({ item }: WishlistItemProps) {
  const { mutate: remove, isPending } = useRemoveFromWishlist();
  const { data: apiMetadata } = useApiCapabilities();
  const directStoreUrl = safeExternalUrl(item.link);
  const storeUrl = apiMetadata?.capabilities.clickOuts && item.listingId && directStoreUrl
    ? getClickOutUrl(item.listingId, directStoreUrl)
    : directStoreUrl;

  return (
    <article
      className="rounded-2xl border p-4 flex flex-col gap-4 bg-[var(--color-bg-card)] shadow-[0_12px_34px_-30px_rgba(32,42,36,0.38)] transition duration-200 hover:-translate-y-0.5 hover:border-[var(--color-border)] sm:flex-row sm:p-5"
      style={{
        backgroundColor: "var(--color-bg-card)",
        borderColor: "var(--color-border)",
      }}
    >
      <BookCover image={item.image} site={item.site} title={item.title} className="h-40 w-full sm:h-32 sm:w-24" sizes="(max-width: 640px) 100vw, 96px" />

      {/* Content */}
      <div className="flex-1 flex flex-col justify-between">
        <div className="space-y-1 mb-4 sm:mb-0">
          <h3
            lang={getContentLanguage(item.title)}
            className="font-semibold break-words text-sm sm:text-base leading-snug line-clamp-2"
            style={{ color: "var(--color-text-primary)" }}
          >
            {item.title}
          </h3>
          {item.author && (
            <p lang={getContentLanguage(item.author)} className="text-sm truncate" style={{ color: "var(--color-text-muted)" }}>
              {item.author}
            </p>
          )}
          <div className="pt-1">
            <SiteLogo site={item.site} />
          </div>
        </div>
        <div>
          <p className="mb-1 text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-[var(--color-text-secondary)]">Saved price</p>
          <PriceBadge price={item.price} />
          {item.createdAt && <p className="mt-1.5 text-[0.68rem] text-[var(--color-text-secondary)]">Saved {formatCheckedAt(item.createdAt)}</p>}
        </div>
      </div>

      {/* Actions */}
      <div className="flex sm:flex-col gap-2 shrink-0 sm:w-32 justify-end sm:justify-start">
        {storeUrl ? (
          <a
            href={storeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-opacity hover:opacity-90 sm:flex-none"
            style={{ backgroundColor: "var(--color-primary)", color: "var(--color-on-primary)" }}
          >
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
            Buy Now
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        ) : (
          <span className="flex-1 sm:flex-none px-2 py-2 text-center text-xs text-[var(--color-text-secondary)]">Link unavailable</span>
        )}
        <button
          type="button"
          onClick={() => remove(item.id)}
          disabled={isPending}
          aria-busy={isPending}
          aria-label={`Remove ${item.title} from wishlist`}
          className="flex h-11 w-11 items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors hover:opacity-80 disabled:opacity-50 sm:h-auto sm:w-full"
          style={{
            borderColor: "var(--color-border)",
            color: "var(--color-danger)",
            backgroundColor: "color-mix(in srgb, var(--color-danger) 10%, transparent)",
          }}
        >
          {isPending ? (
            <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
          ) : (
            <Trash2 className="w-3 h-3" aria-hidden="true" />
          )}
          <span className="hidden sm:inline">Remove</span>
        </button>
      </div>
    </article>
  );
}
