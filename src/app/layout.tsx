import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import { Providers } from "@/lib/providers";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { MaintenanceNotice } from "@/components/layout/MaintenanceNotice";
import { EntryModal } from "@/components/layout/EntryModal";
import { MicrosoftClarity } from "@/components/shared/MicrosoftClarity";

export const metadata: Metadata = {
  title: {
    default: "BookHuntBD — Find your next read for less",
    template: "%s | BookHuntBD",
  },
  description:
    "Find books and compare listings from participating Bangladeshi bookshops. Save favourites and get an email when a tracked price reaches your target.",
  keywords: ["books", "Bangladesh", "book prices", "bookshops", "price alerts"],
  icons: {
    icon: "/favicon.png",
    shortcut: "/favicon.png",
    apple: "/favicon.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en-BD" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `(()=>{try{const s=localStorage.getItem('bookhunt-theme');const d=window.matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.dataset.theme=s==='light'||s==='dark'?s:(d?'dark':'light')}catch{document.documentElement.dataset.theme='light'}})()` }} />
      </head>
      <body className="min-h-screen flex flex-col">
        <Providers>
          <MaintenanceNotice />
          <a
            href="#main-content"
            className="fixed left-4 top-4 z-[100] -translate-y-20 rounded-xl bg-[var(--color-primary)] px-4 py-3 text-sm font-semibold text-[var(--color-on-primary)] shadow-lg transition-transform focus:translate-y-0 focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-white"
          >
            Skip to main content
          </a>
          <Suspense fallback={<div className="h-[4.25rem] border-b border-[var(--color-border)] bg-[var(--color-bg-card)]" aria-hidden="true" />}>
            <Navbar />
          </Suspense>
          <main id="main-content" tabIndex={-1} className="flex-1 scroll-mt-20 outline-none">{children}</main>
          <EntryModal />
          <MicrosoftClarity />
          <Suspense fallback={<div className="h-20 border-t border-[var(--color-border)] bg-[var(--color-bg-card)]" aria-hidden="true" />}>
            <Footer />
          </Suspense>
        </Providers>
      </body>
    </html>
  );
}
