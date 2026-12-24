import { RefreshCw, SearchX } from "lucide-react";

interface NoResultsProps {
  query?: string;
  variant?: "no_matches" | "filtered_out" | "all_failed";
  onRetry?: () => void;
  onClearFilters?: () => void;
}

export function NoResults({
  query,
  variant = "no_matches",
  onRetry,
  onClearFilters,
}: NoResultsProps) {
  const title =
    variant === "all_failed"
      ? "Couldn't reach the bookstores"
      : variant === "filtered_out"
        ? "No results match these filters"
        : `No books found${query ? ` for “${query}”` : ""}`;

  const description =
    variant === "all_failed"
      ? "We couldn't connect to the participating bookshops right now. Please try again shortly."
      : variant === "filtered_out"
        ? "Try removing or broadening one of your active filters."
        : "Check the spelling or try searching by the author’s name.";

  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] px-6 py-16 text-center">
      <SearchX className="h-12 w-12" style={{ color: "var(--color-text-muted)" }} aria-hidden="true" />
      <div>
        <h2 className="text-base font-semibold" style={{ color: "var(--color-text-primary)" }}>
          {title}
        </h2>
        <p className="mt-1 text-sm" style={{ color: "var(--color-text-secondary)" }}>
          {description}
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        {variant === "filtered_out" && onClearFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="inline-flex min-h-11 items-center rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--color-on-primary)] transition hover:bg-[var(--color-primary-hover)]"
          >
            Clear filters
          </button>
        )}
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] px-4 py-2.5 text-sm font-semibold text-[var(--color-text-secondary)] transition hover:bg-[var(--color-bg-muted)]"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Try again
          </button>
        )}
      </div>
    </div>
  );
}
