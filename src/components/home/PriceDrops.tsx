"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowDownRight, ExternalLink } from "lucide-react";
import { BookCover } from "@/components/shared/BookCover";
import { getSiteLabel } from "@/components/shared/SiteLogo";
import { useApiCapabilities } from "@/hooks/useApiCapabilities";
import { api } from "@/lib/axios";
import { getClickOutUrl } from "@/lib/clickout";
import { formatTaka } from "@/lib/format";
import { safeExternalUrl } from "@/lib/safe-link";
import { getContentLanguage } from "@/lib/content-language";

type PriceDrop = {
  id: string;
  title: string;
  author: string | null;
  site: string;
  link: string;
  image: string | null;
  price: number;
  previousPrice: number;
  changePercent: number;
  checkedAt: string | null;
};

export function PriceDrops() {
  const { data: metadata } = useApiCapabilities();
  const { data } = useQuery({
    queryKey: ["discovery", "price-drops"],
    queryFn: () => api.get<{ items: PriceDrop[] }>("/api/discovery/price-drops", { params: { limit: 6 } }).then((response) => response.data.items),
    enabled: metadata?.capabilities.priceDrops === true,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  if (!data?.length) return null;

  return (
    <section className="mx-auto mt-10 max-w-5xl sm:mt-14" aria-labelledby="price-drops-title">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)]"><ArrowDownRight className="h-4 w-4" aria-hidden="true" />From observed price history</p>
          <h2 id="price-drops-title" className="mt-2 text-2xl font-semibold tracking-tight text-[var(--color-text-primary)] sm:text-3xl">Prices that moved down</h2>
          <p className="mt-2 text-sm text-[var(--color-text-secondary)]">Based on recent changes we observed for the same retailer listing.</p>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {data.map((item) => {
          const retailerLink = safeExternalUrl(item.link);
          const href = metadata?.capabilities.clickOuts && retailerLink
            ? getClickOutUrl(item.id, retailerLink)
            : retailerLink;
          return (
            <article key={item.id} className="flex gap-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4 shadow-[0_12px_30px_-26px_rgba(32,42,36,0.3)]">
              <BookCover image={item.image} site={item.site} title={item.title} className="h-32 w-24" sizes="96px" />
              <div className="flex min-w-0 flex-1 flex-col">
                <p className="text-xs font-semibold text-[var(--color-text-secondary)]">{getSiteLabel(item.site)}</p>
                <h3 lang={getContentLanguage(item.title)} className="mt-1 line-clamp-2 break-words text-sm font-semibold text-[var(--color-text-primary)]">{item.title}</h3>
                {item.author && <p lang={getContentLanguage(item.author)} className="mt-1 line-clamp-1 text-xs text-[var(--color-text-secondary)]">{item.author}</p>}
                <p className="mt-2 text-sm font-bold text-[var(--color-primary)]">{formatTaka(item.price)}</p>
                <p className="text-xs text-[var(--color-text-secondary)]">Previously observed at <span className="line-through">{formatTaka(item.previousPrice)}</span></p>
                <p className="mt-1 text-xs font-semibold text-[var(--color-primary)]">{item.changePercent}% lower than the previous observation</p>
                {href && <a href={href} target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex min-h-11 items-end gap-1.5 pt-3 text-xs font-semibold text-[var(--color-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">Check retailer listing <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /><span className="sr-only">(opens in a new tab)</span></a>}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
