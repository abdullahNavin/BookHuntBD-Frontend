"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  Bell,
  BookOpen,
  LayoutDashboard,
  Mail,
  Megaphone,
  Menu,
  MessageSquare,
  Search,
  Settings,
  Store,
  X,
} from "lucide-react";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import { useSession } from "@/lib/auth";
import { api } from "@/lib/axios";

const ADMIN_NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/books", label: "Books", icon: BookOpen },
  { href: "/admin/retailers", label: "Retailers", icon: Store },
  { href: "/admin/alerts", label: "Price Alerts", icon: Bell },
  { href: "/admin/sponsors", label: "Sponsors & Banners", icon: Megaphone },
  { href: "/admin/modal", label: "Promo Modal", icon: MessageSquare },
  { href: "/admin/inquiries", label: "Inquiries", icon: Mail, adminOnly: true },
  { href: "/admin/analytics", label: "Search Analytics", icon: Search },
  { href: "/admin/settings", label: "Settings", icon: Settings, adminOnly: true },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const { data: session } = useSession();

  const { data: profile, isLoading: isProfileLoading } = useQuery<{ role: "USER" | "VIEWER" | "ADMIN" }>({
    queryKey: ["user-profile-role", session?.user.id],
    queryFn: () => api.get<{ role: "USER" | "VIEWER" | "ADMIN" }>("/api/users/me").then((r) => r.data),
    enabled: !!session,
  });

  const isStaff = profile?.role === "ADMIN" || profile?.role === "VIEWER";
  const isAdmin = profile?.role === "ADMIN";

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  const navContent = (
    <nav aria-label="Admin navigation" className="space-y-1">
      {ADMIN_NAV.filter((item) => !item.adminOnly || isAdmin).map((item) => {
        const Icon = item.icon;
        const active = isActive(item.href, item.exact);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileNavOpen(false)}
            aria-current={active ? "page" : undefined}
            className={`flex min-h-11 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
              active
                ? "bg-[var(--color-primary)] text-[var(--color-on-primary)] shadow-sm"
                : "text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-text-primary)]"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <ProtectedRoute>
      {isProfileLoading ? (
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <p role="status" aria-live="polite" className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-5 text-sm">
            Checking staff permissions…
          </p>
        </div>
      ) : !isStaff ? (
        <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
          <div role="status" className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-8 text-center">
            <h1 className="text-xl font-bold text-[var(--color-text-primary)]">Staff access required</h1>
            <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
              Your account does not have permission to view the admin dashboard.
            </p>
            <Link
              href="/"
              className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-[var(--color-primary)] px-5 text-sm font-semibold text-[var(--color-on-primary)]"
            >
              Return home
            </Link>
          </div>
        </div>
      ) : (
        <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          {/* Mobile top bar */}
          <div className="mb-5 flex items-center justify-between rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] px-4 py-3 lg:hidden">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-primary)]">Admin</p>
              <p className="text-sm font-semibold text-[var(--color-text-primary)]">
                {ADMIN_NAV.find((item) => isActive(item.href, item.exact))?.label ?? "Dashboard"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-expanded={mobileNavOpen}
              aria-label={mobileNavOpen ? "Close admin menu" : "Open admin menu"}
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-muted)] text-[var(--color-text-primary)]"
            >
              {mobileNavOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>

          {mobileNavOpen && (
            <div className="mb-5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-3 lg:hidden">
              {navContent}
            </div>
          )}

          <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
            {/* Desktop sidebar */}
            <aside className="sticky top-[5.25rem] hidden w-60 shrink-0 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-3 shadow-[0_12px_32px_-28px_rgba(32,42,36,0.35)] lg:block">
              <div className="mb-3 px-3 pt-1">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)]">
                  BookHuntBD
                </p>
                <p className="text-sm font-bold text-[var(--color-text-primary)]">Admin Console</p>
              </div>
              {navContent}
            </aside>

            <div className="min-w-0 flex-1">{children}</div>
          </div>
        </div>
      )}
    </ProtectedRoute>
  );
}
