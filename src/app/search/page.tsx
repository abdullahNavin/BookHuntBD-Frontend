"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SearchBar } from "@/components/search/SearchBar";
import { SearchFilters } from "@/components/search/SearchFilters";
import { SearchToolbar } from "@/components/search/SearchToolbar";
import { GroupedBookCard } from "@/components/search/GroupedBookCard";
import { Pagination } from "@/components/search/Pagination";
import { NoResults } from "@/components/search/NoResults";
import { SponsorBanner } from "@/components/shared/SponsorBanner";
import { ErrorMessage } from "@/components/shared/ErrorMessage";
import { SkeletonCard } from "@/components/shared/SkeletonCard";
import { useBooks } from "@/hooks/useBooks";
import { useApiCapabilities } from "@/hooks/useApiCapabilities";
import { usePromotions } from "@/hooks/usePromotions";
import { useFilters } from "@/hooks/useFilters";
import { useWishlist, useAddToWishlist, useRemoveFromWishlist } from "@/hooks/useWishlist";
import { CreateAlertDialog } from "@/components/alerts/CreateAlertDialog";
import { useSession } from "@/lib/auth";
import { formatCheckedAt } from "@/lib/format";
import { getUserFacingError } from "@/lib/error-message";
import { getContentLanguage } from "@/lib/content-language";
import { getSiteLabel } from "@/components/shared/SiteLogo";
import { groupBookOffers } from "@/lib/group-offers";
import { BookOpen, X } from "lucide-react";
import { toast } from "sonner";
import type { BookResult } from "@/types/book";

const SORT_OPTIONS = [
  { value: "price_asc", label: "Price: Low → High" },
  { value: "price_desc", label: "Price: High → Low" },
  { value: "discount_desc", label: "Discount %" },
  { value: "site_asc", label: "Bookshop A → Z" },
];

interface PendingBookAction {
  intent: "wishlist" | "alert";
  book: BookResult;
  returnTo: string;
}

function SearchPageContent() {
  const { filters, setFilter, clearFilters } = useFilters();
  const searchParams = useSearchParams();
  const router = useRouter();
  const resultsHeadingRef = useRef<HTMLHeadingElement>(null);
  const query = (searchParams.get("query") || "").trim();
  const queryString = searchParams.toString();
  const returnTo = queryString ? `/search?${queryString}` : "/search";
  const { data: session, isPending: isSessionPending } = useSession();
  const { data, isLoading, isFetching, isPlaceholderData, error, refetch } = useBooks(query, filters);
  const { data: wishlist = [] } = useWishlist();
  const { data: apiMetadata } = useApiCapabilities();
  const { data: promotions } = usePromotions();

  const enabledSites = new Set(apiMetadata?.stores?.filter((store) => store.enabled).map((store) => store.site) ?? []);
  const searchedStoreCount = apiMetadata
    ? filters.site
      ? filters.site.split(",").map((site) => site.trim()).filter((site) => enabledSites.has(site)).length
      : enabledSites.size
    : null;
  const clickOutsEnabled = apiMetadata?.capabilities.clickOuts === true;
  const { mutate: addWishlist } = useAddToWishlist();
  const { mutate: removeWishlist } = useRemoveFromWishlist();

  const [alertOpen, setAlertOpen] = useState(false);
  const [selectedBook, setSelectedBook] = useState<BookResult | null>(null);
  const [dismissedWarningKey, setDismissedWarningKey] = useState<string | null>(null);

  const needsNewQuery = Boolean(data && data.query !== query.trim().toLowerCase());
  const showLoading = Boolean(query) && (isLoading || (isPlaceholderData && needsNewQuery));
  const readyData = needsNewQuery ? undefined : data;
  const isUpdating = Boolean(query) && isFetching && !showLoading && Boolean(readyData);

  const hasActiveFilters = Boolean(
    filters.site || filters.minPrice || filters.maxPrice || filters.minDiscount || filters.stock
  );

  const groupedBooks = useMemo(
    () => (readyData?.results ? groupBookOffers(readyData.results) : []),
    [readyData]
  );

  useEffect(() => {
    if (!data || needsNewQuery || isFetching) return;
    const lastPage = Math.max(1, data.totalPages);
    if (filters.page > lastPage) setFilter("page", String(lastPage));
  }, [data, filters.page, isFetching, needsNewQuery, setFilter]);

  const startSignIn = (intent: PendingBookAction["intent"], book: BookResult) => {
    if (typeof window !== "undefined") {
      try {
        const pendingAction: PendingBookAction = { intent, book, returnTo };
        window.sessionStorage.setItem("bookhunt:pending-action", JSON.stringify(pendingAction));
      } catch {
        toast.info("After signing in, choose this listing again to continue.");
      }
    }
    router.push(`/auth/login?returnTo=${encodeURIComponent(returnTo)}`);
  };

  const handleWishlistToggle = (book: BookResult) => {
    if (isSessionPending) {
      toast.info("Checking your account. Try again in a moment.");
      return;
    }
    if (!session) {
      startSignIn("wishlist", book);
      return;
    }

    const existing = wishlist.find((item) => item.link === book.link);
    if (existing) {
      removeWishlist(existing.id);
    } else {
      addWishlist({
        listingId: book.id,
        title: book.title,
        link: book.link,
        site: book.site,
        price: book.price,
        image: book.image,
        author: book.author,
      });
    }
  };

  const handleAddAlert = (book: BookResult) => {
    if (isSessionPending) {
      toast.info("Checking your account. Try again in a moment.");
      return;
    }
    if (!session) {
      startSignIn("alert", book);
      return;
    }
    setSelectedBook(book);
    setAlertOpen(true);
  };

  useEffect(() => {
    if (isSessionPending || !session || !readyData || isFetching || typeof window === "undefined") return;

    const clearPendingAction = () => {
      try {
        window.sessionStorage.removeItem("bookhunt:pending-action");
      } catch {
        // Storage can be disabled by the browser.
      }
    };

    try {
      const raw = window.sessionStorage.getItem("bookhunt:pending-action");
      if (!raw) return;
      const pending = JSON.parse(raw) as PendingBookAction;
      if (
        !pending ||
        (pending.intent !== "wishlist" && pending.intent !== "alert") ||
        typeof pending.returnTo !== "string" ||
        typeof pending.book?.link !== "string"
      ) {
        clearPendingAction();
        return;
      }

      if (pending.returnTo !== returnTo) {
        clearPendingAction();
        return;
      }

      clearPendingAction();
      const matchingBook = readyData.results.find((result) => result.link === pending.book.link);
      if (!matchingBook) {
        toast.error("That listing is no longer in these results. Please choose it again.");
        return;
      }

      if (pending.intent === "wishlist") {
        addWishlist({
          listingId: matchingBook.id,
          title: matchingBook.title,
          link: matchingBook.link,
          site: matchingBook.site,
          price: matchingBook.price,
          image: matchingBook.image,
          author: matchingBook.author,
        });
      } else {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setSelectedBook(matchingBook);
        setAlertOpen(true);
      }
    } catch {
      clearPendingAction();
    }
  }, [isSessionPending, session, readyData, isFetching, returnTo, addWishlist]);

  const statusAnnouncement = showLoading
    ? `Searching bookshops for ${query}`
    : isUpdating
      ? "Updating search results"
      : readyData
        ? `${readyData.total} ${readyData.total === 1 ? "listing" : "listings"} found for ${query}`
        : "";

  const totalStoresCount = apiMetadata?.stores?.length ?? 9;
  const allStoresFailed = Boolean(readyData && readyData.results.length === 0 && readyData.failed.length >= totalStoresCount);
  const partialFailures = readyData?.failed.filter((site) => enabledSites.size === 0 || enabledSites.has(site)) ?? [];
  const warningKey = readyData && partialFailures.length > 0
    ? `${readyData.query}|${readyData.fetchedAt}|${partialFailures.join(",")}`
    : null;
  const showPartialFailureWarning = Boolean(
    warningKey &&
    readyData &&
    readyData.results.length > 0 &&
    dismissedWarningKey !== warningKey
  );

  return (
    <div className="mx-auto max-w-7xl px-4 pb-14 pt-4 sm:px-6 lg:px-8 lg:pt-6">
      {/* Single aria-live status region */}
      <div className="sr-only" role="status" aria-live="polite">
        {statusAnnouncement}
      </div>

      {/* Centered, constrained-width sticky search toolbar */}
      <div className="sticky top-[4.25rem] z-30 -mx-4 mb-5 border-b border-[var(--color-border)]/70 px-4 py-2.5 backdrop-blur-md sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="mx-auto flex max-w-3xl flex-col gap-2 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1">
            <SearchBar defaultValue={query} isFetching={isFetching} compact />
          </div>
          <label className="flex shrink-0 items-center justify-between gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] px-3 py-1 text-xs font-medium text-[var(--color-text-secondary)] sm:justify-start">
            <span>Sort</span>
            <select
              aria-label="Sort results by"
              value={filters.sort}
              onChange={(e) => setFilter("sort", e.target.value)}
              className="min-h-9 bg-transparent pr-1 text-xs font-semibold text-[var(--color-text-primary)] outline-none"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {/* Summary scrolls away */}
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-text-secondary)]">Bookshop search</p>
          <h1
            ref={resultsHeadingRef}
            tabIndex={-1}
            className="mt-1 break-words text-xl font-semibold tracking-tight text-[var(--color-text-primary)] outline-none sm:text-2xl"
          >
            {query ? (
              <>
                Results for{" "}
                <span lang={getContentLanguage(query)} className="font-serif font-normal italic text-[var(--color-primary)]">
                  “{query}”
                </span>
              </>
            ) : (
              "Find your next read"
            )}
          </h1>
        </div>
        {query && searchedStoreCount !== null && (
          <span className="hidden rounded-full border border-[var(--color-border)] bg-[var(--color-bg-card)]/70 px-3 py-1.5 text-xs font-medium text-[var(--color-text-secondary)] sm:inline-flex">
            {showLoading ? "Checking" : readyData ? "Across" : "Search"} {searchedStoreCount}{" "}
            {searchedStoreCount === 1 ? "bookshop" : "bookshops"}
          </span>
        )}
      </div>

      <div className="flex flex-col items-start gap-5 md:flex-row md:gap-7">
        <SearchFilters />

        <div className="min-w-0 w-full flex-1 space-y-4">
          {!query && !isLoading && !readyData && (
            <section
              aria-labelledby="search-welcome-title"
              className="relative isolate min-h-[17rem] overflow-hidden rounded-[1.75rem] border border-[var(--color-border)] bg-[radial-gradient(ellipse_at_92%_10%,color-mix(in_srgb,var(--color-primary)_16%,transparent),transparent_34%),linear-gradient(135deg,var(--color-bg-card)_0%,var(--color-bg-muted)_100%)] p-6 shadow-[0_18px_50px_-42px_rgba(32,42,36,0.55)] sm:p-9"
            >
              <div className="relative max-w-2xl">
                <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-bg-card)] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.13em] text-[var(--color-primary)]">
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  Local bookshops, one search
                </div>
                <h2 id="search-welcome-title" className="max-w-xl font-serif text-2xl font-medium leading-tight tracking-tight text-[var(--color-text-primary)] sm:text-3xl">
                  Search across Bangladesh’s bookshops
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-6 text-[var(--color-text-secondary)] sm:text-base">
                  Enter a title, author, or publisher above to compare listings from local online bookshops.
                </p>

                <div className="mt-6">
                  <p className="mb-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-text-secondary)]">Example searches</p>
                  <div className="flex flex-wrap gap-2">
                    {["Atomic Habits", "Humayun Ahmed", "Harry Potter"].map((example) => (
                      <button
                        key={example}
                        type="button"
                        aria-label={`Search for ${example}`}
                        onClick={() => router.push(`/search?query=${encodeURIComponent(example)}`)}
                        className="min-h-11 rounded-full border border-[var(--color-border)] bg-[var(--color-bg-card)] px-3.5 py-2 text-sm font-medium text-[var(--color-primary)] shadow-sm transition hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary)]"
                      >
                        {example}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          )}

          {showLoading && (
            <div className="space-y-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <SkeletonCard key={index} />
              ))}
            </div>
          )}

          {error && !showLoading && readyData && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--color-warning-soft)] bg-[var(--color-warning-soft)] px-4 py-3 text-sm text-[var(--color-warning)]">
              <span>Refresh failed. Showing prices checked {formatCheckedAt(readyData.fetchedAt)}.</span>
              <button type="button" onClick={() => refetch()} className="inline-flex min-h-11 items-center rounded-lg px-2.5 py-1 font-semibold underline underline-offset-2">
                Try again
              </button>
            </div>
          )}
          {error && !showLoading && !readyData && (
            <ErrorMessage message={getUserFacingError(error, "We couldn’t load these listings.")} onRetry={() => refetch()} />
          )}

          {showPartialFailureWarning && warningKey && (
            <div className="relative flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--color-warning)]/25 bg-[var(--color-warning-soft)] py-3 pl-4 pr-11 text-sm text-[var(--color-warning)]" role="status">
              <p className="min-w-0 flex-1">
                Some bookshops could not be checked: <strong>{partialFailures.map(getSiteLabel).join(", ")}</strong>. Showing available results from other stores.
              </p>
              <button
                type="button"
                onClick={() => refetch()}
                className="min-h-9 shrink-0 rounded-lg px-2.5 text-xs font-semibold underline underline-offset-2 hover:opacity-80"
              >
                Retry
              </button>
              <button
                type="button"
                onClick={() => setDismissedWarningKey(warningKey)}
                aria-label="Dismiss unavailable bookshops alert"
                className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-lg text-[var(--color-warning)] transition-colors hover:bg-black/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}

          {readyData && !showLoading && (
            <SearchToolbar total={readyData.total} isUpdating={isUpdating} />
          )}

          {readyData && readyData.results.length === 0 && !showLoading && (
            <NoResults
              query={query}
              variant={allStoresFailed ? "all_failed" : hasActiveFilters ? "filtered_out" : "no_matches"}
              onRetry={allStoresFailed || partialFailures.length > 0 ? () => refetch() : undefined}
              onClearFilters={hasActiveFilters ? clearFilters : undefined}
            />
          )}

          {readyData && readyData.results.length > 0 && !showLoading && (
            <div className="space-y-4">
              <div className="space-y-4">
                {groupedBooks.map((group) => (
                  <GroupedBookCard
                    key={group.groupKey}
                    group={group}
                    isWishlisted={wishlist.some((item) => item.link === group.primaryBook.link)}
                    onWishlistToggle={handleWishlistToggle}
                    onAddAlert={handleAddAlert}
                    clickOutsEnabled={clickOutsEnabled}
                  />
                ))}
              </div>

              <Pagination
                currentPage={readyData.page}
                totalPages={readyData.totalPages}
                onPageChange={() => {
                  resultsHeadingRef.current?.focus();
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              />
            </div>
          )}

          {/* Bottom Sponsor Banner */}
          <SponsorBanner banner={promotions?.searchSponsorBanner} className="mt-6" />
        </div>
      </div>

      {selectedBook && (
        <CreateAlertDialog
          book={selectedBook}
          open={alertOpen}
          onOpenChange={setAlertOpen}
        />
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-12"><SkeletonCard /></div>}>
      <SearchPageContent />
    </Suspense>
  );
}
