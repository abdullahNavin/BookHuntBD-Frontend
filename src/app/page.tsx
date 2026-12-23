import Image from "next/image";
import Link from "next/link";
import { SearchBar } from "@/components/search/SearchBar";
import { SupportedStores } from "@/components/home/SupportedStores";
import { PriceDrops } from "@/components/home/PriceDrops";
import { ArrowDownRight, ArrowRight, BadgeCheck, Bell, BookOpen, ChevronDown, Heart, PackageCheck, Sparkles, Truck } from "lucide-react";

const steps = [
  {
    number: "01",
    icon: BookOpen,
    title: "Find your book",
    description: "Search by title, author, or publisher. We check the bookshops for you.",
  },
  {
    number: "02",
    icon: ArrowDownRight,
    title: "Compare prices",
    description: "See available listings together and sort by the price that works for you.",
  },
  {
    number: "03",
    icon: Bell,
    title: "Catch a better price",
    description: "Save a listing or set a target and we’ll email you when it’s reached.",
  },
];

const purchaseChecks = [
  {
    icon: BadgeCheck,
    title: "Match the edition",
    description: "Search results can include different editions. Confirm the author, format, and ISBN on the bookshop’s page.",
  },
  {
    icon: PackageCheck,
    title: "Check availability",
    description: "Retailer stock can change. Check that the book is still available before you place an order.",
  },
  {
    icon: Truck,
    title: "Review delivery cost",
    description: "Delivery charges depend on the shop and destination, so check the final total at checkout.",
  },
];

const faqs = [
  {
    question: "Does BookHuntBD sell or ship books?",
    answer: "No. BookHuntBD helps you find and compare retailer listings. You complete your purchase on the bookshop’s website.",
  },
  {
    question: "Are results guaranteed to be the same edition?",
    answer: "No. Search results are listings that match your query, and they may represent different editions or formats. Check the ISBN and edition details with the retailer.",
  },
  {
    question: "Does the listed price include delivery?",
    answer: "Delivery fees can vary by bookshop and address. The retailer shows the final price before you place your order.",
  },
  {
    question: "How do price alerts work?",
    answer: "Choose a retailer listing and set a target price. We check the listing periodically and email you when it reaches your target. Each alert is one-time, and you can re-arm it later.",
  },
];

export default function HomePage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-16 pt-5 sm:px-6 lg:px-8 lg:pt-8">
      <section className="relative isolate overflow-hidden rounded-[2rem] border border-[var(--color-border)] bg-[var(--color-bg-muted)] shadow-[0_24px_70px_-42px_rgba(34,56,42,0.32)] sm:min-h-[530px]">
        <div className="absolute inset-y-0 right-0 -z-10 hidden w-[66%] sm:block">
          <Image
            src="/images/hero-books.png"
            alt="A quiet reading corner with a stack of books"
            fill
            priority
            sizes="(max-width: 1024px) 60vw, 800px"
            className="object-cover object-right"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[var(--color-bg-muted)] via-[var(--color-bg-muted)]/85 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-bg-muted)]/45 via-transparent to-[var(--color-bg-muted)]/15" />
        </div>

        <div className="relative max-w-3xl px-6 py-12 sm:px-10 sm:py-16 lg:px-14 lg:py-[4.5rem]">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-bg-card)] px-3.5 py-2 text-xs font-semibold tracking-wide text-[var(--color-primary)] shadow-sm backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            MADE FOR READERS IN BANGLADESH
          </div>

          <h1 className="max-w-2xl text-[clamp(2.25rem,10vw,2.7rem)] font-semibold leading-[1.04] tracking-[-0.055em] text-[var(--color-text-primary)] sm:text-6xl lg:text-[4.4rem]">
            The right book.
            <br />
            <span className="font-serif font-normal italic text-[var(--color-primary)]">A better price.</span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-7 text-[var(--color-text-secondary)] sm:text-lg">
            Search participating Bangladeshi bookshops in one place. Compare current listings, keep your favourites close, and know when a tracked price reaches your target.
          </p>

          <div className="mt-8 max-w-2xl rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-2 shadow-[0_18px_50px_-28px_rgba(34,56,42,0.5)] backdrop-blur-md sm:p-2.5">
            <SearchBar />
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-[var(--color-text-secondary)] sm:text-sm">
            <span className="inline-flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[var(--color-success)] shadow-[0_0_0_4px_rgba(76,138,93,0.12)]" />
              Current listings from participating bookshops
            </span>
            <span aria-hidden="true" className="hidden text-[var(--color-text-muted)] sm:inline">·</span>
            <span>No cost to search</span>
          </div>
        </div>

        <div className="absolute bottom-6 right-7 hidden items-center gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] px-4 py-3 shadow-lg backdrop-blur-md lg:flex">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
            <Heart className="h-5 w-5" fill="currentColor" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-medium text-[var(--color-text-secondary)]">Your next read</p>
            <p className="text-sm font-semibold text-[var(--color-text-primary)]">Closer than you think.</p>
          </div>
          <ArrowRight className="ml-2 h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
        </div>
      </section>

      <PriceDrops />

      <section className="mx-auto mt-14 max-w-5xl px-1 sm:mt-20" aria-labelledby="how-it-works">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-text-secondary)]">A little more reading, a little less searching</p>
            <h2 id="how-it-works" className="mt-2 text-2xl font-semibold tracking-tight text-[var(--color-text-primary)] sm:text-3xl">
              Your book hunt, made simple
            </h2>
          </div>
          <span className="hidden rounded-full border border-[var(--color-border)] bg-[var(--color-bg-card)] px-3 py-1.5 text-xs font-medium text-[var(--color-text-secondary)] sm:inline-flex">
            Search · Compare · Save
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-3 sm:gap-4">
          {steps.map(({ number, icon: Icon, title, description }) => (
            <article key={number} className="group rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)]/85 p-5 transition duration-200 hover:-translate-y-0.5 hover:border-[var(--color-border)] hover:shadow-[0_16px_40px_-28px_rgba(34,56,42,0.35)] sm:p-6">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs tracking-widest text-[var(--color-text-secondary)]">{number}</span>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)] transition-colors group-hover:bg-[var(--color-primary-soft)]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>
              <h3 className="mt-5 text-base font-semibold text-[var(--color-text-primary)]">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-[var(--color-text-secondary)]">{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto mt-14 max-w-5xl border-t border-[var(--color-border)] pt-7 sm:mt-16 sm:pt-8" aria-labelledby="supported-stores">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-xs">
            <h2 id="supported-stores" className="text-sm font-semibold text-[var(--color-text-secondary)]">Participating bookshops</h2>
            <p className="mt-1 text-xs leading-5 text-[var(--color-text-secondary)]">Availability can change. We show which bookshops are currently enabled.</p>
          </div>
          <SupportedStores />
        </div>
      </section>

      <section className="mx-auto mt-16 max-w-5xl sm:mt-20" aria-labelledby="purchase-checks">
        <div className="rounded-[1.75rem] border border-[var(--color-border)] bg-[linear-gradient(135deg,var(--color-primary-soft)_0%,var(--color-bg-card)_58%,var(--color-bg-card)_100%)] p-6 sm:p-9">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)]">Before you buy</p>
            <h2 id="purchase-checks" className="mt-2 text-2xl font-semibold tracking-tight text-[var(--color-text-primary)] sm:text-3xl">
              Compare the listing. Confirm the details.
            </h2>
            <p className="mt-3 text-sm leading-6 text-[var(--color-text-secondary)] sm:text-base">
              BookHuntBD helps you find options across stores. A quick check on the retailer’s page helps make sure the book and final price are right for you.
            </p>
          </div>

          <div className="mt-7 grid gap-3 sm:grid-cols-3 sm:gap-4">
            {purchaseChecks.map(({ icon: Icon, title, description }) => (
              <article key={title} className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-5 shadow-[0_14px_36px_-30px_rgba(34,56,42,0.45)]">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-sm font-semibold text-[var(--color-text-primary)]">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-[var(--color-text-secondary)]">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto mt-16 max-w-5xl sm:mt-20" aria-labelledby="home-faq">
        <div className="mb-6 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-text-secondary)]">Good to know</p>
          <h2 id="home-faq" className="mt-2 text-2xl font-semibold tracking-tight text-[var(--color-text-primary)] sm:text-3xl">
            A few quick answers
          </h2>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {faqs.map(({ question, answer }) => (
            <details key={question} className="group rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)]/85 p-5 transition-colors open:border-[var(--color-border)] open:bg-[var(--color-bg-card)] sm:p-6">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-[var(--color-text-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-primary)]">
                <span>{question}</span>
                <ChevronDown className="h-4 w-4 shrink-0 text-[var(--color-text-secondary)] transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>
              <p className="mt-3 pr-5 text-sm leading-6 text-[var(--color-text-secondary)]">{answer}</p>
            </details>
          ))}
        </div>

        <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <p className="text-sm font-semibold text-[var(--color-text-primary)]">Ready to start your book hunt?</p>
            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">Check current listings across participating bookshops.</p>
          </div>
          <Link href="/search" className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--color-on-primary)] shadow-sm transition hover:bg-[var(--color-primary-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary)] sm:self-auto">
            Search books <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
