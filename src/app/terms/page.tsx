import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Terms and conditions for using BookHuntBD book search, price comparison, and price alert services.",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)]">Legal</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-[var(--color-text-primary)]">Terms & Conditions</h1>
      <p className="mt-2 text-xs text-[var(--color-text-muted)]">
        Draft product terms for BookHuntBD — subject to owner and legal review prior to final publication.
      </p>

      <div className="mt-8 space-y-7 text-sm leading-7 text-[var(--color-text-secondary)]">
        <section>
          <h2 className="text-base font-semibold text-[var(--color-text-primary)]">1. Service overview</h2>
          <p className="mt-2">
            BookHuntBD is a book discovery and price comparison platform. We aggregate publicly accessible or partner-authorized book listings from participating Bangladeshi online bookshops. BookHuntBD does not sell, stock, pack, or ship books, and does not process customer payments for book purchases.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[var(--color-text-primary)]">2. Retailer prices & availability</h2>
          <p className="mt-2">
            Book prices, discounts, editions, ISBNs, stock availability, and delivery charges are controlled solely by the respective retailers and may change at any time. Always verify the final price, edition, and delivery terms on the retailer’s website before placing an order.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[var(--color-text-primary)]">3. Price alerts</h2>
          <p className="mt-2">
            Signed-in users may create book-level target-price alerts. BookHuntBD checks enabled retailers periodically (currently every 6 hours) and is not a real-time price feed. When an enabled retailer lists a matching book at or below your target price, we send a one-time email notification. Active and triggered price alerts are automatically deleted 2 years after their creation date.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[var(--color-text-primary)]">4. Sponsored content & affiliate links</h2>
          <p className="mt-2">
            BookHuntBD may display clearly labeled sponsored banners or promotional placements. Paid promotions are kept separate from organic search results and never alter organic search ranking. Where an authorized affiliate arrangement exists, outbound retailer links may include affiliate tracking parameters that allow BookHuntBD to earn a commission on qualifying referrals at no extra cost to you.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[var(--color-text-primary)]">5. Acceptable use</h2>
          <p className="mt-2">
            You agree not to abuse, scrape, overload, or attempt unauthorized access to BookHuntBD’s APIs or underlying infrastructure. We may rate-limit or suspend accounts that violate these rules.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[var(--color-text-primary)]">6. Contact</h2>
          <p className="mt-2">
            Questions about these terms can be sent through our{" "}
            <Link href="/contact" className="font-semibold text-[var(--color-primary)] underline underline-offset-2">
              Contact page
            </Link>.
          </p>
        </section>
      </div>
    </div>
  );
}
