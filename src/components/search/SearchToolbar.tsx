"use client";

import { X } from "lucide-react";
import { useFilters } from "@/hooks/useFilters";
import { getSiteLabel } from "@/components/shared/SiteLogo";

const STOCK_LABELS: Record<string, string> = {
  in_stock: "In stock",
  out_of_stock: "Out of stock",
  unknown: "Availability unconfirmed",
};

interface SearchToolbarProps {
  total: number;
  isUpdating?: boolean;
}

export function SearchToolbar({ total, isUpdating = false }: SearchToolbarProps) {
  const { filters, setFilter, setFilters, clearFilters } = useFilters();
  const activeSites = filters.site ? filters.site.split(",").filter(Boolean) : [];

  const chips: Array<{ key: string; label: string; onRemove: () => void }> = [];

  if (filters.stock) {
    chips.push({
      key: "stock",
      label: STOCK_LABELS[filters.stock] ?? filters.stock,
      onRemove: () => setFilter("stock", ""),
    });
  }
  if (filters.minPrice) {
    chips.push({
      key: "minPrice",
      label: `Min ৳${filters.minPrice}`,
      onRemove: () => setFilter("minPrice", ""),
    });
  }
  if (filters.maxPrice) {
    chips.push({
      key: "maxPrice",
      label: `Under ৳${filters.maxPrice}`,
      onRemove: () => setFilter("maxPrice", ""),
    });
  }
  if (filters.minDiscount) {
    chips.push({
      key: "minDiscount",
      label: `${filters.minDiscount}%+ off`,
      onRemove: () => setFilter("minDiscount", ""),
    });
  }
  for (const site of activeSites) {
    chips.push({
      key: `site-${site}`,
      label: getSiteLabel(site),
      onRemove: () => {
        const next = activeSites.filter((s) => s !== site);
        setFilters({ site: next.join(",") });
      },
    });
  }

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-sm">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-[var(--color-text-secondary)]">
            <strong className="text-[var(--color-text-primary)]">{total}</strong> {total === 1 ? "listing" : "listings"} found
          </p>
          {isUpdating && (
            <span className="inline-flex items-center rounded-full bg-[var(--color-primary-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--color-primary)]">
              Updating…
            </span>
          )}
        </div>
      </div>

      {chips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2" aria-label="Active filters">
          {chips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={chip.onRemove}
              aria-label={`Remove ${chip.label} filter`}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-bg-card)] px-3 py-1 text-xs font-medium text-[var(--color-text-primary)] transition hover:bg-[var(--color-bg-muted)]"
            >
              <span>{chip.label}</span>
              <X className="h-3.5 w-3.5 text-[var(--color-text-muted)]" aria-hidden="true" />
            </button>
          ))}
          <button
            type="button"
            onClick={clearFilters}
            className="min-h-9 rounded-full px-2.5 text-xs font-semibold text-[var(--color-primary)] hover:bg-[var(--color-primary-soft)]"
          >
            Clear all
          </button>
        </div>
      )}
    </div>
  );
}
