"use client";

import { ExternalLink, Megaphone } from "lucide-react";
import { usePromotions } from "@/hooks/usePromotions";
import { safeMediaOrLinkUrl } from "@/lib/safe-link";

export function PromoPlacement() {
  const { data } = usePromotions();
  const promo = data?.homePromoPlacement;
  if (!promo || !promo.enabled || !promo.title || !promo.destinationUrl) return null;

  const href = safeMediaOrLinkUrl(promo.destinationUrl);
  if (!href) return null;
  const imageSrc = promo.imageUrl ? safeMediaOrLinkUrl(promo.imageUrl) : undefined;

  return (
    <section className="mx-auto mt-10 max-w-5xl sm:mt-14" aria-label="Promoted offer">
      <div className="flex flex-col gap-5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-5 shadow-[0_14px_36px_-28px_rgba(34,56,42,0.35)] sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex min-w-0 items-start gap-4">
          {imageSrc ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={imageSrc}
              alt={promo.title}
              className="h-16 w-16 shrink-0 rounded-xl border border-[var(--color-border)] object-cover"
              loading="lazy"
            />
          ) : (
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
              <Megaphone className="h-5 w-5" aria-hidden="true" />
            </span>
          )}
          <div className="min-w-0">
            <span className="inline-flex items-center rounded-full bg-[var(--color-warning-soft)] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--color-warning)]">
              {promo.badgeLabel || "Promoted"}
            </span>
            <h2 className="mt-2 text-base font-semibold text-[var(--color-text-primary)] sm:text-lg">{promo.title}</h2>
            {promo.description && (
              <p className="mt-1 text-sm leading-6 text-[var(--color-text-secondary)]">{promo.description}</p>
            )}
          </div>
        </div>
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer sponsored"
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 self-start rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--color-on-primary)] transition hover:bg-[var(--color-primary-hover)] sm:self-center"
        >
          {promo.ctaLabel || "Learn more"}
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
          <span className="sr-only">(opens promoted link in a new tab)</span>
        </a>
      </div>
    </section>
  );
}
