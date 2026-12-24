import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Bell, Store, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "About Us",
  description: "Learn how BookHuntBD helps readers in Bangladesh discover books, compare prices across participating bookshops, and track price drops.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)]">About BookHuntBD</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-[var(--color-text-primary)] sm:text-4xl">
        Helping readers in Bangladesh find the right book at a better price
      </h1>
      <p className="mt-4 text-base leading-7 text-[var(--color-text-secondary)]">
        BookHuntBD is a book discovery and price comparison platform built for readers in Bangladesh. Instead of opening a dozen browser tabs to check different online bookshops, you can search once, compare available listings side by side, and visit the bookshop of your choice to complete your order.
      </p>

      <div className="mt-10 grid gap-5 sm:grid-cols-2">
        <article className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-6">
          <BookOpen className="h-6 w-6 text-[var(--color-primary)]" aria-hidden="true" />
          <h2 className="mt-4 text-lg font-semibold text-[var(--color-text-primary)]">Organic search results</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--color-text-secondary)]">
            Normal search results are ranked by relevance and book/listing data. Paid promotions and sponsored banners appear only in clearly labeled placements and never influence organic search ordering.
          </p>
        </article>

        <article className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-6">
          <Bell className="h-6 w-6 text-[var(--color-primary)]" aria-hidden="true" />
          <h2 className="mt-4 text-lg font-semibold text-[var(--color-text-primary)]">Book-level price alerts</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--color-text-secondary)]">
            Signed-in readers can set a target price for a book. BookHuntBD checks enabled retailers periodically and sends an email notification when any enabled shop offers the book at or below your target price.
          </p>
        </article>

        <article className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-6">
          <Store className="h-6 w-6 text-[var(--color-primary)]" aria-hidden="true" />
          <h2 className="mt-4 text-lg font-semibold text-[var(--color-text-primary)]">Retailer partnerships</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--color-text-secondary)]">
            BookHuntBD does not sell or ship books directly. Participating retailers are integrated through direct communication and agreement. Bookshops interested in collaborating can reach out via our{" "}
            <Link href="/contact" className="font-semibold text-[var(--color-primary)] underline underline-offset-2">
              Contact page
            </Link>.
          </p>
        </article>

        <article className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-6">
          <ShieldCheck className="h-6 w-6 text-[var(--color-primary)]" aria-hidden="true" />
          <h2 className="mt-4 text-lg font-semibold text-[var(--color-text-primary)]">How we sustain the platform</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--color-text-secondary)]">
            Searching BookHuntBD is free for readers. The platform is supported by clearly labeled sponsored banners, promotional placements, retailer partnerships, and authorized affiliate referrals.
          </p>
        </article>
      </div>
    </div>
  );
}
