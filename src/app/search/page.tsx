"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SearchBar } from "@/components/search/SearchBar";
import { SearchFilters } from "@/components/search/SearchFilters";
import { ResultsTable } from "@/components/search/ResultsTable";
import { ResultsGrid } from "@/components/search/ResultsGrid";
import { Pagination } from "@/components/search/Pagination";
import { NoResults } from "@/components/search/NoResults";
import { ErrorMessage } from "@/components/shared/ErrorMessage";
import { SkeletonCard, SkeletonRow } from "@/components/shared/SkeletonCard";
import { useBooks } from "@/hooks/useBooks";
import { useApiCapabilities } from "@/hooks/useApiCapabilities";
import { useFilters } from "@/hooks/useFilters";
import { useWishlist, useAddToWishlist, useRemoveFromWishlist } from "@/hooks/useWishlist";
import { CreateAlertDialog } from "@/components/alerts/CreateAlertDialog";
import { useSession } from "@/lib/auth";
import { formatCheckedAt } from "@/lib/format";
import { getUserFacingError } from "@/lib/error-message";
import { getContentLanguage } from "@/lib/content-language";
import { getSiteLabel } from "@/components/shared/SiteLogo";
import { BookOpen, Info } from "lucide-react";
import { toast } from "sonner";
import type { BookResult } from "@/types/book";

interface PendingBookAction {
  intent: "wishlist" | "alert";
  book: BookResult;
  returnTo: string;
}

function SearchPageContent() {
  const { filters, setFilter } = useFilters();
  const searchParams = useSearchParams();
  const router = useRouter();
  const query = (searchParams.get("query") || "").trim();
  const queryString = searchParams.toString();
  const returnTo = queryString ? `/search?${queryString}` : "/search";
  const { data: session, isPending: isSessionPending } = useSession();
  const { data, isLoading, isFetching, isPlaceholderData, error, refetch } = useBooks(query, filters);
  const { data: wishlist = [] } = useWishlist();
  const { data: apiMetadata } = useApiCapabilities();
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

  const needsNewQuery = Boolean(data && data.query !== query.trim().toLowerCase());
  const showLoading = Boolean(query) && (isLoading || isPlaceholderData);
  const readyData = needsNewQuery || isPlaceholderData ? undefined : data;
  const searchedStoreLabel = showLoading ? "Checking" : readyData ? "Across" : "Search unavailable";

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
        // This intent comes from sessionStorage after auth, once its listing is available.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setSelectedBook(matchingBook);
        setAlertOpen(true);
      }
    } catch {
      clearPendingAction();
    }
  }, [isSessionPending, session, readyData, isFetching, returnTo, addWishlist]);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-14 pt-6 sm:px-6 lg:px-8 lg:pt-9">
      <div className="mb-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)]/85 p-2 shadow-[0_12px_34px_-28px_rgba(32,42,36,0.4)] sm:mb-8 sm:p-2.5">
        <SearchBar defaultValue={query} isFetching={isFetching} />
      </div>

      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-text-secondary)]">Bookshop search</p>
          <h1 className="mt-1 break-words text-xl font-semibold tracking-tight text-[var(--color-text-primary)] sm:text-2xl">
            {query ? <>Results for <span lang={getContentLanguage(query)} className="font-serif font-normal italic text-[var(--color-primary)]">“{query}”</span></> : "Find your next read"}
          </h1>
        </div>
        {query && searchedStoreCount !== null && <span className="hidden rounded-full border border-[var(--color-border)] bg-[var(--color-bg-card)]/70 px-3 py-1.5 text-xs font-medium text-[var(--color-text-secondary)] sm:inline-flex">{searchedStoreLabel} {searchedStoreCount} {searchedStoreCount === 1 ? "bookshop" : "bookshops"}</span>}
      </div>

      {isFetching && query && !showLoading && (
        <p className="mb-4 text-xs font-medium text-[var(--color-text-secondary)]" role="status" aria-live="polite">Refreshing store listings…</p>
      )}

      <div className="flex flex-col items-start gap-5 md:flex-row md:gap-7">
        <SearchFilters />

        <div className="min-w-0 w-full flex-1">
          {!query && !isLoading && !readyData && (
            <section
              aria-labelledby="search-welcome-title"
              className="relative isolate min-h-[17rem] overflow-hidden rounded-[1.75rem] border border-[var(--color-border)] bg-[radial-gradient(ellipse_at_92%_10%,color-mix(in_srgb,var(--color-primary)_16%,transparent),transparent_34%),linear-gradient(135deg,var(--color-bg-card)_0%,var(--color-bg-muted)_100%)] p-6 shadow-[0_18px_50px_-42px_rgba(32,42,36,0.55)] sm:p-9"
            >
              <div className="pointer-events-none absolute -right-10 -top-12 -z-10 h-44 w-44 rounded-full border border-[var(--color-border)]/70 sm:right-8 sm:top-6 sm:h-52 sm:w-52" aria-hidden="true" />
              <div className="pointer-events-none absolute right-5 top-8 -z-10 hidden h-24 w-24 rotate-6 items-center justify-center rounded-[1.75rem] border border-[var(--color-border)] bg-[var(--color-primary-soft)]/75 text-[var(--color-primary)] shadow-[0_18px_38px_-24px_rgba(39,104,79,0.6)] sm:flex" aria-hidden="true">
                <BookOpen className="h-10 w-10" strokeWidth={1.35} />
              </div>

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
                        className="min-h-11 rounded-full border border-[var(--color-border)] bg-[var(--color-bg-card)] px-3.5 py-2 text-sm font-medium text-[var(--color-primary)] shadow-sm transition hover:-translate-y-0.5 hover:border-[var(--color-border)] hover:bg-[var(--color-bg-card)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary)]"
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
            <>
              <div className="mb-4 hidden overflow-hidden rounded-2xl border 2xl:block" style={{ borderColor: "var(--color-border)" }}>
                <table className="w-full"><tbody>{Array.from({ length: 6 }).map((_, index) => <SkeletonRow key={index} />)}</tbody></table>
              </div>
              <div className="grid grid-cols-1 gap-4 min-[1024px]:grid-cols-2 2xl:hidden">
                {Array.from({ length: 4 }).map((_, index) => <SkeletonCard key={index} />)}
              </div>
              <p className="mt-4 text-center text-sm text-[var(--color-text-secondary)]" role="status" aria-live="polite">Checking bookshops for “{query}”…</p>
            </>
          )}

          {error && !showLoading && readyData && (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--color-warning-soft)] bg-[var(--color-warning-soft)] px-4 py-3 text-sm text-[var(--color-warning)]" role="status">
              <span>Refresh failed. Showing prices checked {formatCheckedAt(readyData.fetchedAt)}.</span>
              <button type="button" onClick={() => refetch()} className="inline-flex min-h-11 items-center rounded-lg px-2.5 py-1 font-semibold underline underline-offset-2">Try again</button>
            </div>
          )}
          {error && !showLoading && !readyData && <ErrorMessage message={getUserFacingError(error, "We couldn’t load these listings.")} onRetry={() => refetch()} />}

          {readyData && readyData.failed.length > 0 && (
            <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-[var(--color-warning-soft)] bg-[var(--color-warning-soft)] px-4 py-3 text-sm text-[var(--color-warning)]" role="status">
              <span aria-hidden="true">ⓘ</span>
              <p>Some bookshops could not be checked: {readyData.failed.map(getSiteLabel).join(", ")}. Prices from the other stores are shown below.</p>
            </div>
          )}

              {readyData && readyData.results.length > 0 && (
                <aside className="mb-4 flex items-start gap-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-primary-soft)] px-4 py-3 text-sm text-[var(--color-text-secondary)]" aria-label="Book listing comparison note">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
                  <p>Listings may be different editions or formats. Check the ISBN and book details on the retailer’s page before buying.</p>
                </aside>
              )}

          {readyData && readyData.results.length === 0 && (
            <NoResults query={query} unavailable={readyData.failed.length >= 9} onRetry={readyData.failed.length > 0 ? () => refetch() : undefined} />
          )}

          {readyData && readyData.results.length > 0 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] px-4 py-3 text-sm">
                <p className="text-[var(--color-text-secondary)]">
                  <strong className="text-[var(--color-text-primary)]">{readyData.total}</strong> {readyData.total === 1 ? "listing" : "listings"} found
                  <span aria-hidden="true" className="mx-2 text-[var(--color-text-muted)]">·</span>
                  <span className="text-xs">Prices checked {formatCheckedAt(readyData.fetchedAt)}</span>
                </p>
                <span className="text-xs font-medium text-[var(--color-text-secondary)]">Sorted by {filters.sort === "price_desc" ? "highest price" : filters.sort === "discount_desc" ? "largest discount" : filters.sort === "site_asc" ? "bookshop" : "lowest price"}</span>
              </div>
              {readyData.results.some((book) => book.affiliateLink) && (
                <p className="px-1 text-xs leading-5 text-[var(--color-text-secondary)]">
                  Some store links may earn BookHuntBD a commission. Retailer prices, stock, and delivery fees can change.
                </p>
              )}

              <ResultsTable
                results={readyData.results}
                wishlist={wishlist}
                onWishlistToggle={handleWishlistToggle}
                onAddAlert={handleAddAlert}
                clickOutsEnabled={clickOutsEnabled}
                startIndex={(readyData.page - 1) * readyData.limit}
              />

              <ResultsGrid
                results={readyData.results}
                wishlist={wishlist}
                onWishlistToggle={handleWishlistToggle}
                onAddAlert={handleAddAlert}
                clickOutsEnabled={clickOutsEnabled}
              />

              {readyData.totalPages > 1 && <Pagination currentPage={readyData.page} totalPages={readyData.totalPages} />}
            </div>
          )}
        </div>
      </div>

      {selectedBook && <CreateAlertDialog book={selectedBook} open={alertOpen} onOpenChange={setAlertOpen} />}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"><div className="mb-6 h-14 animate-pulse rounded-2xl bg-[var(--color-bg-muted)]" /><div className="h-[34rem] animate-pulse rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)]" /></div>}>
      <SearchPageContent />
    </Suspense>
  );
}
