"use client";

import { useFilters } from "@/hooks/useFilters";
import { useApiCapabilities } from "@/hooks/useApiCapabilities";
import { SlidersHorizontal } from "lucide-react";
import { useId, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import type { Filters } from "@/hooks/useFilters";

const SORT_OPTIONS = [
  { value: "price_asc", label: "Price: Low → High" },
  { value: "price_desc", label: "Price: High → Low" },
  { value: "discount_desc", label: "Discount %" },
  { value: "site_asc", label: "Bookshop A → Z" },
];

const SITES = [
  { value: "bookshoper", label: "Bookshoper" },
  { value: "dheebooks", label: "Dhee Books" },
  { value: "boibazar", label: "Boibazar" },
  { value: "harekrokom", label: "Harekrokom" },
  { value: "eboighar", label: "Eboighar" },
  { value: "baatighar", label: "Baatighar" },
  { value: "rokomari", label: "Rokomari" },
  { value: "wafilife", label: "Wafilife" },
  { value: "prothoma", label: "Prothoma" },
];

function FilterPanel() {
  const { filters, setFilter, setFilters, clearFilters } = useFilters();
  const { data: apiMetadata } = useApiCapabilities();
  const uid = useId();
  const sortName = `${uid}-sort`;
  const sortLabelId = `${uid}-sort-label`;
  const siteLabelId = `${uid}-site-label`;
  const [minPrice, setMinPrice] = useState(filters.minPrice);
  const [maxPrice, setMaxPrice] = useState(filters.maxPrice);
  const [minDiscount, setMinDiscount] = useState(filters.minDiscount);
  const [stock, setStock] = useState<Filters["stock"] | "">(filters.stock ?? "");
  const [filterError, setFilterError] = useState("");

  const applyAdvancedFilters = () => {
    if (minPrice && maxPrice && Number(minPrice) > Number(maxPrice)) {
      setFilterError("Minimum price must not exceed maximum price.");
      return;
    }
    setFilterError("");
    setFilters({ minPrice, maxPrice, minDiscount, stock: stock || undefined });
  };

  const fieldClassName = "min-h-11 w-full rounded-lg border px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]";
  const fieldStyle = { backgroundColor: "var(--color-bg-card)", borderColor: "var(--color-border)", color: "var(--color-text-primary)" };

  return (
    <div className="space-y-6">
      <h2 className="text-sm font-semibold" style={{ color: "var(--color-text-primary)" }}>
        Filters
      </h2>

      {/* Sort */}
      <div>
        <p
          id={sortLabelId}
          className="text-xs font-medium uppercase tracking-wider mb-2"
          style={{ color: "var(--color-text-muted)" }}
        >
          Sort by
        </p>
        <div className="space-y-1" role="radiogroup" aria-labelledby={sortLabelId}>
          {SORT_OPTIONS.map((opt) => (
            <label
              key={opt.value}
              className="flex min-h-11 items-center gap-2 cursor-pointer rounded px-1 transition-colors hover:opacity-80"
            >
              <input
                type="radio"
                name={sortName}
                value={opt.value}
                checked={filters.sort === opt.value}
                onChange={() => setFilter("sort", opt.value)}
                className="accent-[var(--color-primary)]"
              />
              <span className="text-sm" style={{ color: "var(--color-text-secondary)" }}>
                {opt.label}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Server-side price, discount, and availability filters */}
      <div className="space-y-3">
        <p className="text-xs font-medium uppercase tracking-wider" style={{ color: "var(--color-text-muted)" }}>
          Refine results
        </p>
        <div className="grid grid-cols-2 gap-2">
          <label className="space-y-1 text-xs" style={{ color: "var(--color-text-secondary)" }}>
            Minimum price (৳)
            <input
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              value={minPrice}
              onChange={(event) => setMinPrice(event.target.value)}
              className={fieldClassName}
              style={fieldStyle}
              aria-label="Minimum price in taka"
            />
          </label>
          <label className="space-y-1 text-xs" style={{ color: "var(--color-text-secondary)" }}>
            Maximum price (৳)
            <input
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              value={maxPrice}
              onChange={(event) => setMaxPrice(event.target.value)}
              className={fieldClassName}
              style={fieldStyle}
              aria-label="Maximum price in taka"
            />
          </label>
        </div>
        <label className="block space-y-1 text-xs" style={{ color: "var(--color-text-secondary)" }}>
          Minimum discount (%)
          <input
            type="number"
            min="0"
            max="100"
            step="1"
            inputMode="numeric"
            value={minDiscount}
            onChange={(event) => setMinDiscount(event.target.value)}
            className={fieldClassName}
            style={fieldStyle}
            aria-label="Minimum discount percentage"
          />
        </label>
        <label className="block space-y-1 text-xs" style={{ color: "var(--color-text-secondary)" }}>
          Availability
          <select
            value={stock}
            onChange={(event) => setStock(event.target.value as Filters["stock"] | "")}
            className={fieldClassName}
            style={fieldStyle}
          >
            <option value="">Any availability</option>
            <option value="in_stock">In stock or unconfirmed</option>
            <option value="out_of_stock">Out of stock</option>
            <option value="unknown">Availability unconfirmed</option>
          </select>
        </label>
        <div aria-live="polite" className="min-h-4 text-xs text-[var(--color-danger)]">{filterError}</div>
        <button
          type="button"
          onClick={applyAdvancedFilters}
          className="min-h-11 w-full rounded-lg px-3 py-2 text-sm font-semibold text-[var(--color-on-primary)] transition-opacity hover:opacity-90"
          style={{ backgroundColor: "var(--color-primary)" }}
        >
          Apply filters
        </button>
      </div>

      {/* Site */}
      <div>
        <p
          id={siteLabelId}
          className="text-xs font-medium uppercase tracking-wider mb-2"
          style={{ color: "var(--color-text-muted)" }}
        >
          Bookshops
        </p>
        <div className="space-y-1" role="group" aria-labelledby={siteLabelId}>
          {SITES.map((site) => {
            const activeSites = filters.site ? filters.site.split(",") : [];
            const checked = activeSites.includes(site.value);
            const isUnavailable = apiMetadata?.stores?.find((store) => store.site === site.value)?.enabled === false;

            const toggleSite = () => {
              const next = checked
                ? activeSites.filter((s) => s !== site.value)
                : [...activeSites, site.value];
              setFilter("site", next.join(","));
            };

            return (
              <label
                key={site.value}
                className="flex min-h-11 items-center gap-2 cursor-pointer rounded px-1 hover:opacity-80"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={isUnavailable}
                  onChange={toggleSite}
                  className="accent-[var(--color-primary)] disabled:cursor-not-allowed"
                />
                <span className="text-sm" style={{ color: isUnavailable ? "var(--color-text-muted)" : "var(--color-text-secondary)" }}>
                  {site.label}{isUnavailable ? " — temporarily unavailable" : ""}
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Clear */}
      <button
        type="button"
        onClick={clearFilters}
        className="min-h-11 w-full rounded-lg py-2 text-xs font-medium transition-opacity hover:opacity-80"
        style={{
          border: "1px solid var(--color-border)",
          color: "var(--color-text-muted)",
        }}
      >
        Clear filters
      </button>
    </div>
  );
}

export function SearchFilters() {
  const [sheetOpen, setSheetOpen] = useState(false);
  const { filters } = useFilters();
  const selectedSiteCount = filters.site ? filters.site.split(",").filter(Boolean).length : 0;
  const selectedFilterCount = selectedSiteCount +
    (filters.sort !== "price_asc" ? 1 : 0) +
    (filters.minPrice || filters.maxPrice ? 1 : 0) +
    (filters.minDiscount ? 1 : 0) +
    (filters.stock ? 1 : 0);
  const filterDraftKey = [filters.minPrice, filters.maxPrice, filters.minDiscount, filters.stock ?? ""].join("|");

  return (
    <Dialog open={sheetOpen} onOpenChange={setSheetOpen}>
      {/* Desktop: sticky sidebar */}
      <aside
        aria-label="Filters"
        className="sticky top-24 hidden w-[230px] shrink-0 self-start rounded-2xl border p-4 shadow-[0_12px_32px_-28px_rgba(32,42,36,0.35)] md:block"
        style={{
          backgroundColor: "var(--color-bg-card)",
          borderColor: "var(--color-border)",
        }}
      >
        <FilterPanel key={filterDraftKey} />
      </aside>

      {/* Mobile: trigger button */}
      <div className="mb-3 md:hidden">
        <DialogTrigger asChild>
          <button
            type="button"
            className="flex min-h-11 items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold"
            style={{
              backgroundColor: "var(--color-bg-muted)",
              border: "1px solid var(--color-border)",
              color: "var(--color-text-secondary)",
            }}
          >
            <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
            Filters{selectedFilterCount > 0 ? ` · ${selectedFilterCount}` : ""}
          </button>
        </DialogTrigger>
      </div>

      <DialogContent className="!bottom-0 !left-0 !top-auto !max-h-[85dvh] !w-full !max-w-none !translate-x-0 !translate-y-0 !overflow-y-auto !rounded-b-none !rounded-t-[1.5rem] border-x-0 border-b-0 px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-6 md:hidden">
        <DialogHeader className="sr-only">
          <DialogTitle>Search filters</DialogTitle>
          <DialogDescription>Choose how to sort listings and which bookshops to include.</DialogDescription>
        </DialogHeader>
        <FilterPanel key={filterDraftKey} />
      </DialogContent>
    </Dialog>
  );
}
