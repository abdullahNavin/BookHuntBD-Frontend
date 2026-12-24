"use client";

import { useRouter, useSearchParams } from "next/navigation";

const SORT_OPTIONS = new Set(["price_asc", "price_desc", "discount_desc", "site_asc"]);
const SITE_OPTIONS = new Set([
  "bookshoper",
  "dheebooks",
  "boibazar",
  "harekrokom",
  "eboighar",
  "baatighar",
  "rokomari",
  "wafilife",
  "prothoma",
]);

export interface Filters {
  sort: string;
  site: string;
  page: number;
  minPrice: string;
  maxPrice: string;
  minDiscount: string;
  stock?: "in_stock" | "out_of_stock" | "unknown";
}

const readAmount = (value: string | null, max = Number.MAX_SAFE_INTEGER) => {
  if (!value || !/^\d+(?:\.\d{1,2})?$/.test(value)) return "";
  const amount = Number(value);
  return Number.isFinite(amount) && amount <= max ? value : "";
};

const STOCK_OPTIONS = new Set(["in_stock", "out_of_stock", "unknown"]);

export function useFilters() {
  const params = useSearchParams();
  const router = useRouter();
  const rawPage = Number(params.get("page") ?? 1);
  const requestedSort = params.get("sort");
  const selectedSites = [...new Set((params.get("site") ?? "")
    .split(",")
    .map((site) => site.trim())
    .filter((site) => SITE_OPTIONS.has(site)))];
  const requestedStock = params.get("stock");
  const rawDiscount = readAmount(params.get("minDiscount"), 100);

  const filters: Filters = {
    sort: requestedSort && SORT_OPTIONS.has(requestedSort) ? requestedSort : "price_asc",
    site: selectedSites.join(","),
    page: Number.isSafeInteger(rawPage) && rawPage > 0 ? rawPage : 1,
    minPrice: readAmount(params.get("minPrice")),
    maxPrice: readAmount(params.get("maxPrice")),
    minDiscount: rawDiscount && Number.isInteger(Number(rawDiscount)) ? rawDiscount : "",
    stock: requestedStock && STOCK_OPTIONS.has(requestedStock)
      ? requestedStock as Filters["stock"]
      : undefined,
  };

  const setFilters = (values: Partial<Omit<Filters, "page">>) => {
    const next = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(values)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    next.set("page", "1");
    router.replace(`?${next.toString()}`);
  };

  const setFilter = (key: string, value: string) => {
    if (key === "page") {
      const parsed = Number(value);
      const safePage = Number.isSafeInteger(parsed) && parsed > 0 ? parsed : 1;
      const next = new URLSearchParams(params.toString());
      next.set("page", String(safePage));
      router.replace(`?${next.toString()}`);
      return;
    }
    setFilters({ [key]: value } as Partial<Omit<Filters, "page">>);
  };

  const clearFilters = () => {
    const query = params.get("query") ?? "";
    router.replace(`?query=${encodeURIComponent(query)}`);
  };

  return { filters, setFilter, setFilters, clearFilters };
}
