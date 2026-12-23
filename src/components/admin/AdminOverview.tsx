"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { Activity, AlertTriangle, Database, RefreshCw, Server, ShieldCheck } from "lucide-react";
import { api } from "@/lib/axios";

type StoreHealth = {
  site: string;
  enabled: boolean;
  circuit: { open: boolean; consecutiveFailures: number; retryAt: string | null };
  runs: number;
  resultCount: number;
  validResultCount: number;
  validResultRate: number | null;
  averageLatencyMs: number | null;
  lastSuccessAt: string | null;
  lastFailure: { category: string; at: string } | null;
};

type Overview = {
  generatedAt: string;
  windowDays: number;
  role: "VIEWER" | "ADMIN";
  health: { database: string; redis: string; workersConfigured: boolean };
  totals: { scraperRuns: number; scraperFailures: number; activeCacheRows: number; outboxByStatus: Record<string, number> };
  queues: Record<string, Record<string, number> | null>;
  stores: StoreHealth[];
  failures?: { page: number; limit: number; total: number; totalPages: number; items: Array<{ site: string; category: string; at: string; durationMs: number }> };
  alertDelivery?: { needsReviewCount: number; items: Array<{ reference: string; status: string; attempts: number; updatedAt: string }> };
};

function formatDate(value: string | null) {
  if (!value) return "No successful run recorded";
  return new Intl.DateTimeFormat("en-BD", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

function HealthPill({ value }: { value: string }) {
  const isReady = value === "ready";
  return <span className={`inline-flex min-h-7 items-center rounded-full px-2.5 text-xs font-semibold ${isReady ? "bg-[var(--color-primary-soft)] text-[var(--color-primary)]" : "bg-[var(--color-warning-soft)] text-[var(--color-warning)]"}`}>{value}</span>;
}

export function AdminOverview() {
  const [days, setDays] = useState(7);
  const [data, setData] = useState<Overview | null>(null);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [errorState, setErrorState] = useState<{ key: string; forbidden: boolean } | null>(null);
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const requestKey = `${days}-${page}-${reloadKey}`;
  const loading = loadedKey !== requestKey;

  useEffect(() => {
    const controller = new AbortController();
    api.get<Overview>("/api/admin/overview", { params: { days, page, limit: 20 }, signal: controller.signal })
      .then((response) => { setData(response.data); })
      .catch((reason: unknown) => {
        if (axios.isCancel(reason)) return;
        setErrorState({ key: requestKey, forbidden: axios.isAxiosError(reason) && reason.response?.status === 403 });
      })
      .finally(() => { if (!controller.signal.aborted) setLoadedKey(requestKey); });
    return () => controller.abort();
  }, [days, page, reloadKey, requestKey]);

  const retry = () => setReloadKey((current) => current + 1);
  const error = errorState?.key === requestKey ? "The operations data could not be loaded. Check your access and try again." : null;
  const requestForbidden = errorState?.key === requestKey && errorState.forbidden;

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8" aria-labelledby="admin-title">
      <div className="mb-7 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)]">BookHuntBD operations</p>
          <h1 id="admin-title" className="mt-2 text-3xl font-bold tracking-tight text-[var(--color-text-primary)]">Service health</h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--color-text-secondary)]">Private, read-only view of scraper reliability, queues, cache, and alert delivery.</p>
        </div>
        <label className="flex min-h-11 items-center gap-2 text-sm font-medium text-[var(--color-text-secondary)]">
          Reporting window
          <select className="min-h-11 rounded-lg border bg-[var(--color-bg-card)] px-3 text-[var(--color-text-primary)]" value={days} onChange={(event) => { setPage(1); setDays(Number(event.target.value)); }}>
            <option value={1}>24 hours</option><option value={7}>7 days</option><option value={30}>30 days</option>
          </select>
        </label>
      </div>

      {loading && <p role="status" aria-live="polite" className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-5 text-sm">Loading operations data…</p>}
      {error && !loading && (
        <div role={requestForbidden ? "status" : "alert"} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-5">
          <p className="font-semibold text-[var(--color-text-primary)]">{requestForbidden ? "Staff access required" : "Operations data unavailable"}</p>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">{requestForbidden ? "Your account does not have permission to view this page." : error}</p>
          {!requestForbidden && <button type="button" onClick={retry} className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-lg bg-[var(--color-primary)] px-4 text-sm font-semibold text-[var(--color-on-primary)]"><RefreshCw className="h-4 w-4" aria-hidden="true" />Retry</button>}
        </div>
      )}

      {data && !loading && (
        <>
          <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Operations summary">
            <article className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4"><div className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]"><Activity className="h-4 w-4" aria-hidden="true" />Scraper runs</div><p className="mt-3 text-2xl font-bold">{data.totals.scraperRuns.toLocaleString("en-BD")}</p><p className="mt-1 text-xs text-[var(--color-text-muted)]">In the last {data.windowDays} days</p></article>
            <article className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4"><div className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]"><AlertTriangle className="h-4 w-4" aria-hidden="true" />Scraper failures</div><p className="mt-3 text-2xl font-bold">{data.totals.scraperFailures.toLocaleString("en-BD")}</p><p className="mt-1 text-xs text-[var(--color-text-muted)]">Safe error categories only</p></article>
            <article className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4"><div className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]"><Database className="h-4 w-4" aria-hidden="true" />Active cached listings</div><p className="mt-3 text-2xl font-bold">{data.totals.activeCacheRows.toLocaleString("en-BD")}</p><p className="mt-1 text-xs text-[var(--color-text-muted)]">Unexpired search rows</p></article>
            <article className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4"><div className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]"><Server className="h-4 w-4" aria-hidden="true" />Dependencies</div><div className="mt-3 flex flex-wrap gap-2"><span className="inline-flex items-center gap-1.5 text-xs"><ShieldCheck className="h-4 w-4" aria-hidden="true" />DB <HealthPill value={data.health.database} /></span><span className="inline-flex items-center gap-1.5 text-xs">Redis <HealthPill value={data.health.redis} /></span></div><p className="mt-2 text-xs text-[var(--color-text-muted)]">Workers {data.health.workersConfigured ? "enabled" : "disabled"}</p></article>
          </div>

          <section className="mb-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4 sm:p-5" aria-labelledby="stores-title">
            <div className="mb-4"><h2 id="stores-title" className="text-lg font-bold">Bookshop scrapers</h2><p className="mt-1 text-sm text-[var(--color-text-secondary)]">Valid-result rate and average response time use runs in the selected window.</p></div>
            <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Bookshop scraper health table">
              <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                <thead><tr className="border-b border-[var(--color-border)] text-xs uppercase tracking-wide text-[var(--color-text-muted)]"><th scope="col" className="p-3">Bookshop</th><th scope="col" className="p-3">State</th><th scope="col" className="p-3">Runs</th><th scope="col" className="p-3">Valid results</th><th scope="col" className="p-3">Avg. latency</th><th scope="col" className="p-3">Last success</th></tr></thead>
                <tbody>{data.stores.map((store) => <tr key={store.site} className="border-b border-[var(--color-border)] last:border-0"><th scope="row" className="p-3 font-semibold capitalize">{store.site.replaceAll("_", " ")}</th><td className="p-3">{!store.enabled ? <span className="text-[var(--color-text-muted)]">Disabled</span> : store.circuit.open ? <span className="font-semibold text-[var(--color-danger)]">Circuit open · until {formatDate(store.circuit.retryAt)}</span> : <span className="text-[var(--color-success)]">Enabled</span>}</td><td className="p-3">{store.runs.toLocaleString("en-BD")}</td><td className="p-3">{store.validResultRate === null ? "—" : `${Math.round(store.validResultRate * 100)}%`} <span className="text-xs text-[var(--color-text-muted)]">({store.validResultCount}/{store.resultCount})</span></td><td className="p-3">{store.averageLatencyMs === null ? "—" : `${store.averageLatencyMs.toLocaleString("en-BD")} ms`}</td><td className="p-3 text-xs">{formatDate(store.lastSuccessAt)}</td></tr>)}</tbody>
              </table>
            </div>
          </section>

          <div className="grid gap-6 lg:grid-cols-2">
            <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4 sm:p-5" aria-labelledby="queues-title">
              <h2 id="queues-title" className="text-lg font-bold">Queue health</h2>
              <p className="mt-1 text-sm text-[var(--color-text-secondary)]">Counts come from Redis and are empty when a queue is unavailable.</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">{Object.entries(data.queues).map(([name, counts]) => <div key={name} className="rounded-xl bg-[var(--color-bg-muted)] p-3"><h3 className="text-sm font-semibold capitalize">{name}</h3>{counts ? <dl className="mt-2 grid grid-cols-2 gap-1 text-xs text-[var(--color-text-secondary)]">{Object.entries(counts).map(([state, count]) => <div key={state} className="flex justify-between gap-2"><dt className="capitalize">{state}</dt><dd className="font-semibold">{count.toLocaleString("en-BD")}</dd></div>)}</dl> : <p className="mt-2 text-xs text-[var(--color-warning)]">Unavailable</p>}</div>)}</div>
              <div className="mt-4 text-sm text-[var(--color-text-secondary)]"><p className="font-semibold text-[var(--color-text-primary)]">Alert email outbox</p>{Object.keys(data.totals.outboxByStatus).length ? <ul className="mt-2 flex flex-wrap gap-3">{Object.entries(data.totals.outboxByStatus).map(([status, count]) => <li key={status}><span className="capitalize">{status.replaceAll("_", " ")}</span>: {count.toLocaleString("en-BD")}</li>)}</ul> : <p className="mt-1">No notification records yet.</p>}</div>
              {data.alertDelivery && <div className="mt-4 border-t border-[var(--color-border)] pt-4"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-semibold text-[var(--color-text-primary)]">Needs operator review</h3><span className="text-xs text-[var(--color-text-muted)]">{data.alertDelivery.needsReviewCount} item(s)</span></div>{data.alertDelivery.items.length ? <ul className="mt-2 divide-y divide-[var(--color-border)]">{data.alertDelivery.items.map((item) => <li key={item.reference} className="flex flex-wrap justify-between gap-2 py-2 text-xs"><span>Ref. {item.reference} · {item.status.replaceAll("_", " ")} · {item.attempts} attempt(s)</span><span>{formatDate(item.updatedAt)}</span></li>)}</ul> : <p className="mt-2 text-sm">No delivery items need review.</p>}<p className="mt-2 text-xs leading-5 text-[var(--color-text-muted)]">Inspect and retry safe records with <code>pnpm alert:retry-outbox</code> from the backend workspace. Recipient addresses and provider errors are intentionally hidden.</p></div>}
            </section>

            <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4 sm:p-5" aria-labelledby="failures-title">
              <div className="flex flex-wrap items-start justify-between gap-2"><div><h2 id="failures-title" className="text-lg font-bold">Recent scraper failures</h2><p className="mt-1 text-sm text-[var(--color-text-secondary)]">Technical error messages and queries are never shown here.</p></div>{data.failures && <p className="text-xs text-[var(--color-text-muted)]">Page {data.failures.page} of {Math.max(1, data.failures.totalPages)}</p>}</div>
              {data.failures?.items.length ? <ul className="mt-4 divide-y divide-[var(--color-border)]">{data.failures.items.map((failure, index) => <li key={`${failure.site}-${failure.at}-${index}`} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"><span className="font-semibold capitalize">{failure.site}</span><span className="rounded-full bg-[var(--color-warning-soft)] px-2.5 py-1 text-xs font-medium text-[var(--color-warning)]">{failure.category.replaceAll("_", " ")}</span><span className="text-xs text-[var(--color-text-muted)]">{formatDate(failure.at)}</span></li>)}</ul> : <p className="mt-4 rounded-xl bg-[var(--color-bg-muted)] p-4 text-sm text-[var(--color-text-secondary)]">No scraper failures in this window.</p>}
              {data.failures && data.failures.totalPages > 1 && <div className="mt-3 flex justify-between"><button type="button" disabled={page <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))} className="min-h-11 rounded-lg border border-[var(--color-border)] px-3 text-sm disabled:opacity-50">Previous</button><button type="button" disabled={page >= data.failures.totalPages} onClick={() => setPage((value) => Math.min(data.failures!.totalPages, value + 1))} className="min-h-11 rounded-lg border border-[var(--color-border)] px-3 text-sm disabled:opacity-50">Next</button></div>}
            </section>
          </div>
          <p className="mt-5 text-right text-xs text-[var(--color-text-muted)]" role="status" aria-live="polite">Updated {formatDate(data.generatedAt)} · access level: {data.role.toLowerCase()}</p>
        </>
      )}
    </section>
  );
}
