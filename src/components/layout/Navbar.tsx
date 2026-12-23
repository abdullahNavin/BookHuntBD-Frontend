"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useSession, signOut } from "@/lib/auth";
import { safeReturnTo } from "@/lib/return-to";
import { queryClient } from "@/lib/queryClient";
import { BookOpen, Heart, Bell, LogIn, UserPlus, LogOut, User, ChevronDown, Search, Loader2, Moon, Sun } from "lucide-react";
import { toast } from "sonner";
import { useRef, useState } from "react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/axios";
import { useTheme } from "@/components/layout/ThemeProvider";

const baseLinkClass = "min-h-11 min-w-11 items-center justify-center gap-2 rounded-xl px-1.5 py-2 text-sm font-medium transition-colors sm:px-3";

export function Navbar() {
  const { data: session, isPending } = useSession();
  const { theme, toggleTheme, isHydrated } = useTheme();
  const { data: profile } = useQuery<{ role: "USER" | "VIEWER" | "ADMIN" }>({
    queryKey: ["user-profile-role", session?.user.id],
    queryFn: () => api.get<{ role: "USER" | "VIEWER" | "ADMIN" }>("/api/users/me").then((response) => response.data),
    enabled: !!session,
  });
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const signOutPendingRef = useRef(false);

  const isCurrent = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const queryString = searchParams.toString();
  const returnTo = safeReturnTo(`${pathname || "/"}${queryString ? `?${queryString}` : ""}`);
  const navStyle = (active: boolean) => ({
    color: active ? "var(--color-primary)" : "var(--color-text-secondary)",
    backgroundColor: active ? "color-mix(in srgb, var(--color-primary) 9%, transparent)" : "transparent",
  });

  const handleSignOut = async () => {
    if (signOutPendingRef.current) return;
    signOutPendingRef.current = true;
    setIsSigningOut(true);
    try {
      await signOut();
      queryClient.removeQueries({ queryKey: ["wishlist"] });
      queryClient.removeQueries({ queryKey: ["alerts"] });
    } catch {
      toast.error("Could not sign out. Please try again.");
    } finally {
      signOutPendingRef.current = false;
      setIsSigningOut(false);
    }
  };

  return (
    <nav
      aria-label="Main navigation"
      className="sticky top-0 z-50 border-b border-[var(--color-border)] bg-[var(--color-bg-card)]/90 backdrop-blur-xl"
    >
      <div className="mx-auto flex h-[4.25rem] max-w-7xl items-center justify-between gap-2 px-3 sm:gap-3 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-2.5 rounded-xl text-[var(--color-text-primary)]"
          aria-label="BookHuntBD home"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--color-primary)] text-[var(--color-on-primary)] shadow-[0_6px_14px_-8px_rgba(39,104,79,0.9)] transition-transform group-hover:-rotate-3 sm:h-9 sm:w-9">
            <BookOpen className="h-[18px] w-[18px]" aria-hidden="true" />
          </span>
          <span className="hidden text-[0.95rem] font-semibold tracking-[-0.04em] min-[400px]:inline sm:text-[1.05rem]">BookHunt<span className="text-[var(--color-primary)]">BD</span></span>
        </Link>

        <div className="flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isHydrated ? `Switch to ${theme === "dark" ? "light" : "dark"} theme` : "Change color theme"}
            aria-pressed={isHydrated ? theme === "dark" : undefined}
            className="hidden h-11 w-11 items-center justify-center rounded-xl text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-bg-muted)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 min-[360px]:inline-flex"
          >
            {!isHydrated || theme === "dark" ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
          </button>
          <Link href="/search" aria-label="Search books" aria-current={isCurrent("/search") ? "page" : undefined} className={`inline-flex ${baseLinkClass}`} style={navStyle(isCurrent("/search"))}>
            <Search className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Search</span>
          </Link>

          {isPending ? (
            <div className="h-9 w-24 animate-pulse rounded-xl bg-[var(--color-bg-muted)]" aria-hidden="true" />
          ) : session ? (
            <>
              <Link href="/wishlist" aria-label="Wishlist" aria-current={isCurrent("/wishlist") ? "page" : undefined} className={`hidden sm:inline-flex ${baseLinkClass}`} style={navStyle(isCurrent("/wishlist"))}>
                <Heart className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Wishlist</span>
              </Link>
              <Link href="/alerts" aria-label="Price alerts" aria-current={isCurrent("/alerts") ? "page" : undefined} className={`hidden sm:inline-flex ${baseLinkClass}`} style={navStyle(isCurrent("/alerts"))}>
                <Bell className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Alerts</span>
              </Link>

              <DropdownMenu.Root>
                <DropdownMenu.Trigger asChild>
                  <button
                    type="button"
                    aria-label="Account menu"
                    className="flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] px-1.5 text-sm font-medium text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-bg-card)] sm:justify-start sm:gap-2 sm:px-2.5"
                  >
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                      <User className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="hidden max-w-[110px] truncate md:inline">{session.user?.name ?? "Account"}</span>
                    <ChevronDown className="hidden h-3.5 w-3.5 sm:block" aria-hidden="true" />
                  </button>
                </DropdownMenu.Trigger>
                <DropdownMenu.Portal>
                  <DropdownMenu.Content
                    align="end"
                    sideOffset={8}
                    className="z-[60] w-56 overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-1.5 shadow-[0_18px_45px_-24px_rgba(32,42,36,0.45)] outline-none"
                  >
                    <DropdownMenu.Label className="block px-3 py-2">
                      <span className="block truncate text-sm font-semibold text-[var(--color-text-primary)]">{session.user?.name ?? "Your account"}</span>
                      <span className="block truncate text-xs text-[var(--color-text-secondary)]">{session.user?.email}</span>
                    </DropdownMenu.Label>
                    <DropdownMenu.Separator className="my-1 h-px bg-[var(--color-border)]" />
                    <DropdownMenu.Item asChild>
                      <Link href="/wishlist" className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-[var(--color-text-secondary)] outline-none transition-colors hover:bg-[var(--color-primary-soft)] focus:bg-[var(--color-primary-soft)]">
                        <Heart className="h-4 w-4" aria-hidden="true" />Wishlist
                      </Link>
                    </DropdownMenu.Item>
                    <DropdownMenu.Item asChild>
                      <Link href="/alerts" className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-[var(--color-text-secondary)] outline-none transition-colors hover:bg-[var(--color-primary-soft)] focus:bg-[var(--color-primary-soft)]">
                        <Bell className="h-4 w-4" aria-hidden="true" />Price alerts
                      </Link>
                    </DropdownMenu.Item>
                    {(profile?.role === "ADMIN" || profile?.role === "VIEWER") && (
                      <DropdownMenu.Item asChild>
                        <Link href="/admin" className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-[var(--color-text-secondary)] outline-none transition-colors hover:bg-[var(--color-primary-soft)] focus:bg-[var(--color-primary-soft)]">
                          <BookOpen className="h-4 w-4" aria-hidden="true" />Operations dashboard
                        </Link>
                      </DropdownMenu.Item>
                    )}
                    <DropdownMenu.Separator className="my-1 h-px bg-[var(--color-border)]" />
                    <DropdownMenu.Item
                      onSelect={(event) => {
                        event.preventDefault();
                        void handleSignOut();
                      }}
                      disabled={isSigningOut}
                      aria-busy={isSigningOut}
                      className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-[var(--color-danger)] outline-none transition-colors hover:bg-[var(--color-danger-soft)] focus:bg-[var(--color-danger-soft)] data-[disabled]:cursor-wait data-[disabled]:opacity-60"
                    >
                      {isSigningOut ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <LogOut className="h-4 w-4" aria-hidden="true" />}
                      {isSigningOut ? "Signing out…" : "Sign out"}
                    </DropdownMenu.Item>
                  </DropdownMenu.Content>
                </DropdownMenu.Portal>
              </DropdownMenu.Root>
            </>
          ) : (
            <>
              <Link
                href={`/auth/login?returnTo=${encodeURIComponent(returnTo)}`}
                aria-label="Log in"
                className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-xl px-1.5 py-2 text-sm font-semibold text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-bg-card)] sm:px-3"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Log in</span>
              </Link>
              <Link
                href={`/auth/register?returnTo=${encodeURIComponent(returnTo)}`}
                aria-label="Create account"
                className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-2.5 py-2 text-sm font-semibold text-[var(--color-on-primary)] shadow-[0_8px_18px_-12px_rgba(39,104,79,0.9)] transition hover:bg-[var(--color-primary-hover)] sm:px-4"
              >
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Create account</span>
                <span className="hidden min-[360px]:inline sm:hidden">Join</span>
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
