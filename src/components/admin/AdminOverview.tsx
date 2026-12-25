"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import axios from "axios";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bell,
  BookOpen,
  Database,
  RefreshCw,
  Server,
  ShieldCheck,
  Store,
  Users,
} from "lucide-react";
import { api } from "@/lib/axios";

type Overview = {
  generatedAt: string;
  windowDays: number;
  role: "VIEWER" | "ADMIN";
  health: { database: string; redis: string; workersConfigured: boolean };
  platform?: { users: number; books: number; activeAlerts: number; enabledStores: number; totalStores: number };
  totals: { scraperRuns: number; scraperFailures: number; activeCacheRows: number; outboxByStatus: Record<string, number> };
  queues: Record<string, Record<string, number> | null>;
  failures?: { page: number; limit: number; total: number; totalPages: number; items: Array<{ site: string; category: string; at: string; durationMs: number }> };
};

function formatDate(value: string | null) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-BD", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

function HealthPill({ value }: { value: string }) {
  const isReady = value === "ready";
  return (
    <span className={`inline-flex min-h-7 items-center rounded-full px-2.5 text-xs font-semibold ${isReady ? "bg-[var(--color-primary-soft)] text-[var(--color-primary)]" : "bg-[var(--color-warning-soft)] text-[var(--color-warning)]"}`}>
      {value}
    </span>
  );
}

export function AdminOverview() {
  const [days, setDays] = useState(7);
  const [data, setData] = useState<Overview | null>(null);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const requestKey = `${days}-${page}-${reloadKey}`;
  const loading = loadedKey !== requestKey;

  useEffect(() => {
    const controller = new AbortController();
    api
      .get<Overview>("/api/admin/overview", { params: { days, page, limit: 10 }, signal: controller.signal })
      .then((response) => setData(response.data))
      .catch((reason: unknown) => {
        if (axios.isCancel(reason)) return;
        setErrorKey(requestKey);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadedKey(requestKey);
      });
    return () => controller.abort();
  }, [days, page, reloadKey, requestKey]);

  const retry = () => setReloadKey((current) => current + 1);
  const hasError = errorKey === requestKey;

  return (
    <section className="space-y-6" aria-labelledby="admin-overview-title">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 id="admin-overview-title" className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)] sm:text-3xl">
            Overview
          </h1>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            Key platform metrics, system dependencies, and queue health.
          </p>
        </div>
        <label className="flex min-h-11 items-center gap-2 text-sm font-medium text-[var(--color-text-secondary)]">
          Window
          <select
            className="min-h-11 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] px-3 text-[var(--color-text-primary)]"
            value={days}
            onChange={(event) => {
              setPage(1);
              setDays(Number(event.target.value));
            }}
          >
            <option value={1}>24 hours</option>
            <option value={7}>7 days</option>
            <option value={30}>30 days</option>
          </select>
        </label>
      </div>

      {loading && (
        <p role="status" aria-live="polite" className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-5 text-sm">
          Loading overview…
        </p>
      )}

      {hasError && !loading && (
        <div role="alert" className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-5">
          <p className="font-semibold text-[var(--color-text-primary)]">Could not load overview</p>
          <button
            type="button"
            onClick={retry}
            className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 text-sm font-semibold text-[var(--color-on-primary)]"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" /> Retry
          </button>
        </div>
      )}

      {data && !loading && (
        <>
          {data.platform && (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <article className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4">
                <div className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]">
                  <Users className="h-4 w-4" aria-hidden="true" /> Registered users
                </div>
                <p className="mt-3 text-2xl font-bold">{data.platform.users.toLocaleString("en-BD")}</p>
              </article>
              <Link href="/admin/books" className="group rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4 transition hover:border-[var(--color-primary)]/40">
                <div className="flex items-center justify-between text-sm text-[var(--color-text-secondary)]">
                  <span className="flex items-center gap-2"><BookOpen className="h-4 w-4" aria-hidden="true" /> Canonical books</span>
                  <ArrowRight className="h-3.5 w-3.5 opacity-60 group-hover:translate-x-0.5" aria-hidden="true" />
                </div>
                <p className="mt-3 text-2xl font-bold">{data.platform.books.toLocaleString("en-BD")}</p>
              </Link>
              <Link href="/admin/alerts" className="group rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4 transition hover:border-[var(--color-primary)]/40">
                <div className="flex items-center justify-between text-sm text-[var(--color-text-secondary)]">
                  <span className="flex items-center gap-2"><Bell className="h-4 w-4" aria-hidden="true" /> Active alerts</span>
                  <ArrowRight className="h-3.5 w-3.5 opacity-60 group-hover:translate-x-0.5" aria-hidden="true" />
                </div>
                <p className="mt-3 text-2xl font-bold">{data.platform.activeAlerts.toLocaleString("en-BD")}</p>
              </Link>
              <Link href="/admin/retailers" className="group rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4 transition hover:border-[var(--color-primary)]/40">
                <div className="flex items-center justify-between text-sm text-[var(--color-text-secondary)]">
                  <span className="flex items-center gap-2"><Store className="h-4 w-4" aria-hidden="true" /> Enabled retailers</span>
                  <ArrowRight className="h-3.5 w-3.5 opacity-60 group-hover:translate-x-0.5" aria-hidden="true" />
                </div>
                <p className="mt-3 text-2xl font-bold">{data.platform.enabledStores} / {data.platform.totalStores}</p>
              </Link>
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <article className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4">
              <div className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]">
                <Activity className="h-4 w-4" aria-hidden="true" /> Scraper runs
              </div>
              <p className="mt-3 text-2xl font-bold">{data.totals.scraperRuns.toLocaleString("en-BD")}</p>
              <p className="mt-1 text-xs text-[var(--color-text-muted)]">Last {data.windowDays} days</p>
            </article>
            <article className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4">
              <div className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]">
                <AlertTriangle className="h-4 w-4" aria-hidden="true" /> Scraper failures
              </div>
              <p className="mt-3 text-2xl font-bold">{data.totals.scraperFailures.toLocaleString("en-BD")}</p>
              <p className="mt-1 text-xs text-[var(--color-text-muted)]">Last {data.windowDays} days</p>
            </article>
            <article className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4">
              <div className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]">
                <Database className="h-4 w-4" aria-hidden="true" /> Active cache rows
              </div>
              <p className="mt-3 text-2xl font-bold">{data.totals.activeCacheRows.toLocaleString("en-BD")}</p>
            </article>
            <article className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4">
              <div className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]">
                <Server className="h-4 w-4" aria-hidden="true" /> Dependencies
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs"><ShieldCheck className="h-4 w-4" aria-hidden="true" />DB <HealthPill value={data.health.database} /></span>
                <span className="inline-flex items-center gap-1.5 text-xs">Redis <HealthPill value={data.health.redis} /></span>
              </div>
              <p className="mt-2 text-xs text-[var(--color-text-muted)]">Workers {data.health.workersConfigured ? "enabled" : "disabled"}</p>
            </article>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-5">
              <h2 className="text-lg font-bold">Queue health</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {Object.entries(data.queues).map(([name, counts]) => (
                  <div key={name} className="rounded-xl bg-[var(--color-bg-muted)] p-3">
                    <h3 className="text-sm font-semibold capitalize">{name}</h3>
                    {counts ? (
                      <dl className="mt-2 grid grid-cols-2 gap-1 text-xs text-[var(--color-text-secondary)]">
                        {Object.entries(counts).map(([state, count]) => (
                          <div key={state} className="flex justify-between gap-2">
                            <dt className="capitalize">{state}</dt>
                            <dd className="font-semibold">{count.toLocaleString("en-BD")}</dd>
                          </div>
                        ))}
                      </dl>
                    ) : (
                      <p className="mt-2 text-xs text-[var(--color-warning)]">Unavailable</p>
                    )}
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-bold">Recent scraper failures</h2>
                {data.failures && (
                  <span className="text-xs text-[var(--color-text-muted)]">
                    Page {data.failures.page} of {Math.max(1, data.failures.totalPages)}
                  </span>
                )}
              </div>
              {data.failures?.items.length ? (
                <ul className="mt-4 divide-y divide-[var(--color-border)]">
                  {data.failures.items.map((failure, idx) => (
                    <li key={`${failure.site}-${failure.at}-${idx}`} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                      <span className="font-semibold capitalize">{failure.site}</span>
                      <span className="rounded-full bg-[var(--color-warning-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--color-warning)]">
                        {failure.category.replaceAll("_", " ")}
                      </span>
                      <span className="text-xs text-[var(--color-text-muted)]">{formatDate(failure.at)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 rounded-xl bg-[var(--color-bg-muted)] p-4 text-sm text-[var(--color-text-secondary)]">
                  No scraper failures in this window.
                </p>
              )}
              {data.failures && data.failures.totalPages > 1 && (
                <div className="mt-3 flex justify-between">
                  <button type="button" disabled={page <= 1} onClick={() => setPage((v) => Math.max(1, v - 1))} className="min-h-10 rounded-lg border border-[var(--color-border)] px-3 text-xs font-semibold disabled:opacity-50">Previous</button>
                  <button type="button" disabled={page >= data.failures.totalPages} onClick={() => setPage((v) => v + 1)} className="min-h-10 rounded-lg border border-[var(--color-border)] px-3 text-xs font-semibold disabled:opacity-50">Next</button>
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </section>
  );
}
