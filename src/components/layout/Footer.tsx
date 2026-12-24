"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { BookOpen } from "lucide-react";
import { useSession } from "@/lib/auth";
import { safeReturnTo } from "@/lib/return-to";
import { useTheme } from "@/components/layout/ThemeProvider";
import { Moon, Sun } from "lucide-react";

export function Footer() {
  const year = new Date().getFullYear();
  const { data: session, isPending } = useSession();
  const { theme, toggleTheme, isHydrated } = useTheme();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();
  const returnTo = safeReturnTo(`${pathname || "/"}${queryString ? `?${queryString}` : ""}`);

  return (
    <footer
      className="mt-auto border-t py-7"
      style={{
        borderColor: "var(--color-border)",
        backgroundColor: "color-mix(in srgb, var(--color-bg-card) 76%, transparent)",
      }}
    >
      <div
        className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 sm:flex-row sm:px-6 lg:px-8"
        style={{ color: "var(--color-text-muted)" }}
      >
        <div className="flex items-center gap-2 text-sm">
          <BookOpen className="h-4 w-4" style={{ color: "var(--color-primary)" }} />
          <span className="font-medium" style={{ color: "var(--color-text-secondary)" }}>
            BookHuntBD
          </span>
        </div>
        <p className="text-xs text-center">
          &copy; {year} BookHuntBD. Made for curious readers in Bangladesh.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4 text-xs">
          <button type="button" onClick={toggleTheme} aria-label={isHydrated ? `Switch to ${theme === "dark" ? "light" : "dark"} theme` : "Change color theme"} aria-pressed={isHydrated ? theme === "dark" : undefined} className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[var(--color-text-secondary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 min-[360px]:hidden">
            {!isHydrated || theme === "dark" ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
          </button>
          <Link href="/" className="hover:opacity-80 transition-opacity">Home</Link>
          <Link href="/about" className="hover:opacity-80 transition-opacity">About</Link>
          <Link href="/contact" className="hover:opacity-80 transition-opacity">Contact</Link>
          <Link href="/terms" className="hover:opacity-80 transition-opacity">Terms</Link>
          <Link href="/privacy" className="hover:opacity-80 transition-opacity">Privacy</Link>
          {!isPending &&
            (session ? (
              <>
                <Link href="/wishlist" className="hover:opacity-80 transition-opacity">
                  Wishlist
                </Link>
                <Link href="/alerts" className="hover:opacity-80 transition-opacity">
                  Alerts
                </Link>
              </>
            ) : (
              <Link href={`/auth/login?returnTo=${encodeURIComponent(returnTo)}`} className="hover:opacity-80 transition-opacity">
                Login
              </Link>
            ))}
        </div>
      </div>
    </footer>
  );
}
