"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Sparkles, ArrowRight } from "lucide-react";
import { BookCover } from "@/components/shared/BookCover";
import { getSiteLabel } from "@/components/shared/SiteLogo";
import { SkeletonCard } from "@/components/shared/SkeletonCard";
import { api } from "@/lib/axios";
import { formatTaka } from "@/lib/format";
import { getContentLanguage } from "@/lib/content-language";

interface PopularBook {
  id: string;
  title: string;
  author: string | null;
  site: string;
  link: string;
  image: string | null;
  price: number;
  searchQuery: string;
}

interface PopularResponse {
  items: PopularBook[];
  source: "search_activity" | "recent_listings" | "none";
}

export function DiscoverBooks() {
  const { data, isLoading, isError, refetch } = useQuery<PopularResponse>({
    queryKey: ["discovery", "popular"],
    queryFn: () => api.get<PopularResponse>("/api/discovery/popular", { params: { limit: 6 } }).then((r) => r.data),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  if (isLoading) {
    return (
      <section className="mx-auto mt-12 max-w-5xl sm:mt-16" aria-labelledby="discover-books-loading">
        <h2 id="discover-books-loading" className="mb-4 text-2xl font-semibold tracking-tight text-[var(--color-text-primary)]">
          Discover books
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <SkeletonCard key={idx} />
          ))}
        </div>
      </section>
    );
  }

  if (isError) {
    return (
      <section className="mx-auto mt-12 max-w-5xl sm:mt-16" aria-labelledby="discover-books-error">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-5">
          <div>
            <h2 id="discover-books-error" className="text-base font-semibold text-[var(--color-text-primary)]">Discover books</h2>
            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">We couldn’t load book suggestions right now.</p>
          </div>
          <button
            type="button"
            onClick={() => void refetch()}
            className="min-h-11 rounded-xl border border-[var(--color-border)] px-4 text-sm font-semibold text-[var(--color-primary)] hover:bg-[var(--color-bg-muted)]"
          >
            Try again
          </button>
        </div>
      </section>
    );
  }

  if (!data?.items?.length) {
    return (
      <section className="mx-auto mt-12 max-w-5xl sm:mt-16" aria-labelledby="discover-books-empty">
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-6 sm:flex-row sm:items-center">
          <div>
            <h2 id="discover-books-empty" className="text-xl font-semibold tracking-tight text-[var(--color-text-primary)]">
              Discover books
            </h2>
            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
              Search for any title or author to start comparing prices across participating bookshops.
            </p>
          </div>
          <Link
            href="/search"
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-muted)] px-4 text-sm font-semibold text-[var(--color-primary)] hover:bg-[var(--color-primary-soft)] sm:self-center"
          >
            Browse search <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    );
  }

  const isActivityBased = data.source === "search_activity";

  return (
    <section className="mx-auto mt-12 max-w-5xl sm:mt-16" aria-labelledby="discover-books-title">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {isActivityBased ? "Popular searches" : "Recently observed"}
          </p>
          <h2 id="discover-books-title" className="mt-2 text-2xl font-semibold tracking-tight text-[var(--color-text-primary)] sm:text-3xl">
            {isActivityBased ? "Popular books" : "Discover books"}
          </h2>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            {isActivityBased
              ? "Books readers have been searching for recently across participating shops."
              : "Recent listings observed across enabled Bangladeshi bookshops."}
          </p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {data.items.map((book) => (
          <Link
            key={book.id}
            href={`/search?query=${encodeURIComponent(book.searchQuery)}`}
            className="group flex gap-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4 shadow-[0_12px_30px_-26px_rgba(32,42,36,0.3)] transition hover:-translate-y-0.5 hover:border-[var(--color-primary)]/40"
          >
            <BookCover image={book.image} site={book.site} title={book.title} className="h-28 w-20 shrink-0" sizes="80px" />
            <div className="flex min-w-0 flex-1 flex-col">
              <p className="text-xs font-medium text-[var(--color-text-secondary)]">{getSiteLabel(book.site)}</p>
              <h3 lang={getContentLanguage(book.title)} className="mt-1 line-clamp-2 break-words text-sm font-semibold text-[var(--color-text-primary)] group-hover:text-[var(--color-primary)]">
                {book.title}
              </h3>
              {book.author && (
                <p lang={getContentLanguage(book.author)} className="mt-1 line-clamp-1 text-xs text-[var(--color-text-secondary)]">
                  {book.author}
                </p>
              )}
              <p className="mt-auto pt-2 text-sm font-bold text-[var(--color-primary)]">
                From {formatTaka(book.price)}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
