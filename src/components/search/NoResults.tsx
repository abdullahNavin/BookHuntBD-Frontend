import { RefreshCw, SearchX } from "lucide-react";

interface NoResultsProps {
  query?: string;
  unavailable?: boolean;
  onRetry?: () => void;
}

export function NoResults({ query, unavailable = false, onRetry }: NoResultsProps) {
  const title = unavailable
    ? "Bookshops are taking a moment"
    : `No listings found${query ? ` for “${query}”` : ""}`;
  const description = unavailable
    ? "We could not reach the stores this time. Try again shortly, or adjust your search."
    : "Try another spelling, author name, or a shorter part of the title.";

  return (
    <div className="flex flex-col items-center gap-4 py-20 text-center" role="status" aria-live="polite">
      <SearchX
        className="w-12 h-12"
        style={{ color: "var(--color-text-muted)" }}
        aria-hidden="true"
      />
      <div>
        <h2 className="font-medium text-base" style={{ color: "var(--color-text-secondary)" }}>
          {title}
        </h2>
        <p className="text-sm mt-1" style={{ color: "var(--color-text-muted)" }}>
          {description}
        </p>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] px-4 py-2.5 text-sm font-semibold text-[var(--color-text-secondary)] transition hover:bg-[var(--color-bg-muted)]"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />Try again
        </button>
      )}
    </div>
  );
}
