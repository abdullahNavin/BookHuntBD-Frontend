"use client";

import { ArrowDown, ArrowUp, Bell, ChevronsUpDown, ExternalLink, Heart } from "lucide-react";
import { SiteLogo } from "@/components/shared/SiteLogo";
import { formatTaka } from "@/lib/format";
import { safeExternalUrl } from "@/lib/safe-link";
import { getClickOutUrl } from "@/lib/clickout";
import { getContentLanguage } from "@/lib/content-language";
import { useFilters } from "@/hooks/useFilters";
import type { BookResult } from "@/types/book";
import type { WishlistItem } from "@/types/wishlist";

type SortKey = "site" | "price" | "discount";

interface ResultsTableProps {
  results: BookResult[];
  wishlist?: WishlistItem[];
  onWishlistToggle?: (book: BookResult) => void;
  onAddAlert?: (book: BookResult) => void;
  startIndex?: number;
  clickOutsEnabled?: boolean;
}

function SortIcon({ active, descending }: { active: boolean; descending: boolean }) {
  if (!active) return <ChevronsUpDown className="ml-1 inline h-3.5 w-3.5 opacity-40" aria-hidden="true" />;
  return descending
    ? <ArrowDown className="ml-1 inline h-3.5 w-3.5 text-[var(--color-primary)]" aria-hidden="true" />
    : <ArrowUp className="ml-1 inline h-3.5 w-3.5 text-[var(--color-primary)]" aria-hidden="true" />;
}

export function ResultsTable({ results, wishlist = [], onWishlistToggle, onAddAlert, startIndex = 0, clickOutsEnabled = false }: ResultsTableProps) {
  const { filters, setFilter } = useFilters();
  const wishlisted = new Set(wishlist.map((item) => item.link));
  const activeKey: SortKey = filters.sort === "site_asc" ? "site" : filters.sort === "discount_desc" ? "discount" : "price";

  const handleSort = (key: SortKey) => {
    const nextSort = key === "price"
      ? filters.sort === "price_asc" ? "price_desc" : "price_asc"
      : key === "discount"
        ? filters.sort === "discount_desc" ? "price_asc" : "discount_desc"
        : filters.sort === "site_asc" ? "price_asc" : "site_asc";
    setFilter("sort", nextSort);
  };

  const sortableHeading = (key: SortKey, label: string) => {
    const isActive = activeKey === key;
    const isDescending = (key === "price" && filters.sort === "price_desc") ||
      (key === "discount" && filters.sort === "discount_desc");
    return (
      <th scope="col" aria-sort={isActive ? isDescending ? "descending" : "ascending" : "none"} className="whitespace-nowrap px-4 py-3 text-left text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[var(--color-text-secondary)]">
        <button
          type="button"
          onClick={() => handleSort(key)}
          className="inline-flex items-center rounded-md transition-colors hover:text-[var(--color-primary)]"
        >
          {label}<SortIcon active={isActive} descending={isDescending} />
        </button>
      </th>
    );
  };

  return (
    <div className="hidden w-full overflow-hidden rounded-2xl border shadow-[0_14px_40px_-32px_rgba(32,42,36,0.4)] 2xl:block" style={{ borderColor: "var(--color-border)" }}>
      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Book search results table">
        <table className="w-full min-w-[1120px] border-collapse" style={{ backgroundColor: "var(--color-bg-card)" }}>
          <thead className="bg-[var(--color-bg-muted)]">
            <tr className="border-b" style={{ borderColor: "var(--color-border)" }}>
              <th scope="col" className="w-12 px-4 py-3 text-left text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[var(--color-text-secondary)]">#</th>
              <th scope="col" className="px-4 py-3 text-left text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[var(--color-text-secondary)]">Book</th>
              <th scope="col" className="px-4 py-3 text-left text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[var(--color-text-secondary)]">Author</th>
              {sortableHeading("site", "Bookshop")}
              <th scope="col" className="whitespace-nowrap px-4 py-3 text-left text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[var(--color-text-secondary)]">Availability</th>
              {sortableHeading("price", "Price")}
              <th scope="col" className="px-4 py-3 text-left text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[var(--color-text-secondary)]">Was</th>
              {sortableHeading("discount", "Saving")}
              <th scope="col" className="px-4 py-3 text-left text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-[var(--color-text-secondary)]">Actions</th>
            </tr>
          </thead>
          <tbody>
            {results.map((book, index) => {
              const isWishlisted = wishlisted.has(book.link);
              const directStoreUrl = safeExternalUrl(book.affiliateLink) ?? safeExternalUrl(book.link);
              const storeUrl = clickOutsEnabled && book.id && directStoreUrl
                ? getClickOutUrl(book.id, directStoreUrl)
                : directStoreUrl;
              return (
                <tr key={`${book.link}-${index}`} className="border-t transition-colors hover:bg-[var(--color-bg-muted)]" style={{ borderColor: "var(--color-border)" }}>
                  <td className="px-4 py-4 text-xs font-medium text-[var(--color-text-secondary)]">{startIndex + index + 1}</td>
                  <td className="max-w-[240px] px-3 py-4">
                    <span lang={getContentLanguage(book.title)} className="line-clamp-2 block text-sm font-semibold leading-5 text-[var(--color-text-primary)]">{book.title}</span>
                    {book.publisher && <span lang={getContentLanguage(book.publisher)} className="mt-1 block truncate text-xs text-[var(--color-text-secondary)]">{book.publisher}</span>}
                  </td>
                  <td className="max-w-[170px] px-3 py-4 text-sm text-[var(--color-text-secondary)]"><span lang={getContentLanguage(book.author)} className="line-clamp-2 break-words" title={book.author ?? undefined}>{book.author ?? "—"}</span></td>
                  <td className="px-3 py-4"><SiteLogo site={book.site} /></td>
                  <td className="whitespace-nowrap px-3 py-4 text-xs text-[var(--color-text-secondary)]">
                    {book.inStock === true ? "In stock" : book.inStock === false ? "Out of stock" : "Unconfirmed"}
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 text-sm font-bold tracking-tight text-[var(--color-text-primary)]">{formatTaka(book.price)}</td>
                  <td className="whitespace-nowrap px-3 py-4 text-xs text-[var(--color-text-secondary)]">
                    {book.oldPrice && book.oldPrice > book.price ? <span className="line-through">{formatTaka(book.oldPrice)}</span> : "—"}
                  </td>
                  <td className="px-3 py-4">
                    {book.discount != null && book.discount > 0
                      ? <span className="inline-flex rounded-full bg-[var(--color-primary-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--color-primary)]">{book.discount}% off</span>
                      : <span className="text-xs text-[var(--color-text-secondary)]">—</span>}
                  </td>
                  <td className="px-3 py-4">
                    <div className="flex items-center gap-1">
                      {storeUrl ? (
                        <a href={storeUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-[var(--color-primary)] px-3 py-2 text-xs font-semibold text-[var(--color-on-primary)] transition hover:bg-[var(--color-primary-hover)]">
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />Shop
                          <span className="sr-only">(opens in a new tab)</span>
                        </a>
                      ) : <span className="text-xs text-[var(--color-text-secondary)]">Link unavailable</span>}
                      {onWishlistToggle && (
                        <button type="button" onClick={() => onWishlistToggle(book)} aria-pressed={isWishlisted} aria-label={isWishlisted ? `Remove ${book.title} from wishlist` : `Save ${book.title} to wishlist`} className="flex h-11 w-11 items-center justify-center rounded-lg border transition hover:bg-[var(--color-danger-soft)]" style={{ borderColor: "var(--color-border)", color: isWishlisted ? "var(--color-danger)" : "var(--color-text-muted)" }}>
                          <Heart className="h-4 w-4" fill={isWishlisted ? "currentColor" : "none"} aria-hidden="true" />
                        </button>
                      )}
                      {onAddAlert && (
                        <button type="button" onClick={() => onAddAlert(book)} aria-label={`Set a price alert for ${book.title}`} className="flex h-11 w-11 items-center justify-center rounded-lg border transition hover:bg-[var(--color-primary-soft)]" style={{ borderColor: "var(--color-border)", color: "var(--color-primary)" }}>
                          <Bell className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
