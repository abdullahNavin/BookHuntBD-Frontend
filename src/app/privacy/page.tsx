import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How BookHuntBD handles account information, price alerts, and anonymized search analytics.",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)]">Legal</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-[var(--color-text-primary)]">Privacy Policy</h1>
      <p className="mt-2 text-xs text-[var(--color-text-muted)]">
        Draft privacy policy reflecting BookHuntBD’s current implementation — subject to owner and legal review prior to final publication.
      </p>

      <div className="mt-8 space-y-7 text-sm leading-7 text-[var(--color-text-secondary)]">
        <section>
          <h2 className="text-base font-semibold text-[var(--color-text-primary)]">1. Account & alert data</h2>
          <p className="mt-2">
            When you sign in (using email/password or Google OAuth), we store your name, email address, and session details to authenticate your account, manage your wishlist, and deliver price-alert emails you request. You can pause alert emails at any time from your Alerts page or via the unsubscribe link in any alert email.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[var(--color-text-primary)]">2. Search history & analytics</h2>
          <p className="mt-2">
            We record normalized search queries, result counts, and a daily-salted one-way hash (not tied to your name or email) to understand popular books and improve search quality. Raw search logs are restricted to authorized administrators and are automatically deleted after 90 days. We do not sell or share identifiable user search histories with retailers.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[var(--color-text-primary)]">3. Contact inquiries</h2>
          <p className="mt-2">
            When you submit our Contact form, we store your name, email, inquiry category, and message so we can respond to your request or partnership inquiry.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-[var(--color-text-primary)]">4. Data retention & deletion</h2>
          <p className="mt-2">
            Price alerts are automatically deleted 2 years after creation. Anonymized search logs and click-out logs are retained for up to 90 days. You may delete individual alerts or wishlist items from your account at any time, or request account deletion through our{" "}
            <Link href="/contact" className="font-semibold text-[var(--color-primary)] underline underline-offset-2">
              Contact page
            </Link>.
          </p>
        </section>
      </div>
    </div>
  );
}
