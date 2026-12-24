"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import {
  Activity,
  AlertTriangle,
  Bell,
  BookOpen,
  Database,
  Megaphone,
  RefreshCw,
  Search,
  Server,
  ShieldCheck,
  Store,
  Users,
} from "lucide-react";
import { api } from "@/lib/axios";
import { queryClient } from "@/lib/queryClient";

type StoreHealth = {
  site: string;
  label?: string;
  enabled: boolean;
  healthStatus?: "working" | "sync_issue" | "not_configured" | "disabled";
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
  platform?: { users: number; books: number; activeAlerts: number; enabledStores: number; totalStores: number };
  searchAnalytics?: { totalSearches: number; topQueries: Array<{ query: string; count: number }> };
  totals: { scraperRuns: number; scraperFailures: number; activeCacheRows: number; outboxByStatus: Record<string, number> };
  queues: Record<string, Record<string, number> | null>;
  stores: StoreHealth[];
  failures?: { page: number; limit: number; total: number; totalPages: number; items: Array<{ site: string; category: string; at: string; durationMs: number }> };
  alertDelivery?: { needsReviewCount: number; items: Array<{ reference: string; status: string; attempts: number; updatedAt: string }> };
  auditLogs?: Array<{ id: string; actorId: string; action: string; target: string; summary: string | null; createdAt: string }>;
};

type SponsorBannerConfig = {
  enabled: boolean;
  title: string;
  imageUrl: string;
  destinationUrl: string;
  altText: string;
};

type HomePromoPlacementConfig = {
  enabled: boolean;
  badgeLabel: string;
  title: string;
  description: string;
  ctaLabel: string;
  imageUrl: string;
  destinationUrl: string;
};

type EntryModalConfig = {
  enabled: boolean;
  title: string;
  description: string;
  imageUrl: string;
  ctaLabel: string;
  destinationUrl: string;
};

type PromotionsBundle = {
  home_sponsor_banner: SponsorBannerConfig;
  search_sponsor_banner: SponsorBannerConfig;
  home_promo_placement: HomePromoPlacementConfig;
  entry_modal: EntryModalConfig;
};

function formatDate(value: string | null) {
  if (!value) return "No successful run recorded";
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

function StoreStatusBadge({ store }: { store: StoreHealth }) {
  if (!store.enabled || store.healthStatus === "disabled") {
    return <span className="inline-flex rounded-full bg-[var(--color-bg-muted)] px-2.5 py-1 text-xs font-medium text-[var(--color-text-muted)]">Disabled</span>;
  }
  if (store.circuit.open || store.healthStatus === "sync_issue") {
    return <span className="inline-flex rounded-full bg-[var(--color-danger-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--color-danger)]">Sync issue</span>;
  }
  if (store.healthStatus === "working") {
    return <span className="inline-flex rounded-full bg-[var(--color-primary-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--color-primary)]">Working</span>;
  }
  return <span className="inline-flex rounded-full bg-[var(--color-warning-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--color-warning)]">No recent runs</span>;
}

export function AdminOverview() {
  const [days, setDays] = useState(7);
  const [data, setData] = useState<Overview | null>(null);
  const [promotions, setPromotions] = useState<PromotionsBundle | null>(null);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [errorState, setErrorState] = useState<{ key: string; forbidden: boolean } | null>(null);
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [togglingSite, setTogglingSite] = useState<string | null>(null);
  const [savingPromo, setSavingPromo] = useState<string | null>(null);
  const requestKey = `${days}-${page}-${reloadKey}`;
  const loading = loadedKey !== requestKey;

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      api.get<Overview>("/api/admin/overview", { params: { days, page, limit: 20 }, signal: controller.signal }),
      api.get<PromotionsBundle>("/api/admin/promotions", { signal: controller.signal }).catch(() => null),
    ])
      .then(([overviewRes, promosRes]) => {
        setData(overviewRes.data);
        if (promosRes) setPromotions(promosRes.data);
      })
      .catch((reason: unknown) => {
        if (axios.isCancel(reason)) return;
        setErrorState({ key: requestKey, forbidden: axios.isAxiosError(reason) && reason.response?.status === 403 });
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadedKey(requestKey);
      });
    return () => controller.abort();
  }, [days, page, reloadKey, requestKey]);

  const retry = () => setReloadKey((current) => current + 1);
  const error = errorState?.key === requestKey ? "The operations data could not be loaded. Check your access and try again." : null;
  const requestForbidden = errorState?.key === requestKey && errorState.forbidden;
  const isAdmin = data?.role === "ADMIN";

  const handleToggleStore = async (site: string, nextEnabled: boolean) => {
    setTogglingSite(site);
    try {
      await api.patch(`/api/admin/stores/${site}`, { enabled: nextEnabled });
      toast.success(`${site} ${nextEnabled ? "enabled" : "disabled"}`);
      queryClient.invalidateQueries({ queryKey: ["api-capabilities"] });
      retry();
    } catch {
      toast.error(`Could not update ${site}`);
    } finally {
      setTogglingSite(null);
    }
  };

  const handleSavePromotion = async (key: keyof PromotionsBundle, payload: PromotionsBundle[keyof PromotionsBundle]) => {
    setSavingPromo(key);
    try {
      const response = await api.put(`/api/admin/promotions/${key}`, payload);
      setPromotions((prev) => (prev ? { ...prev, [key]: response.data } : prev));
      queryClient.invalidateQueries({ queryKey: ["public-promotions"] });
      toast.success("Promotion settings saved");
      retry();
    } catch {
      toast.error("Invalid promotion settings. Check that URLs use http:// or https://.");
    } finally {
      setSavingPromo(null);
    }
  };

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8" aria-labelledby="admin-title">
      <div className="mb-7 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)]">BookHuntBD operations</p>
          <h1 id="admin-title" className="mt-2 text-3xl font-bold tracking-tight text-[var(--color-text-primary)]">Admin & service health</h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--color-text-secondary)]">
            Manage participating retailers, sponsor placements, entry modal, and inspect scraper reliability and alert delivery.
          </p>
        </div>
        <label className="flex min-h-11 items-center gap-2 text-sm font-medium text-[var(--color-text-secondary)]">
          Reporting window
          <select className="min-h-11 rounded-lg border bg-[var(--color-bg-card)] px-3 text-[var(--color-text-primary)]" value={days} onChange={(event) => { setPage(1); setDays(Number(event.target.value)); }}>
            <option value={1}>24 hours</option>
            <option value={7}>7 days</option>
            <option value={30}>30 days</option>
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
          {data.platform && (
            <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Platform totals">
              <article className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4">
                <div className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]"><Users className="h-4 w-4" aria-hidden="true" />Registered users</div>
                <p className="mt-3 text-2xl font-bold">{data.platform.users.toLocaleString("en-BD")}</p>
              </article>
              <article className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4">
                <div className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]"><BookOpen className="h-4 w-4" aria-hidden="true" />Canonical books</div>
                <p className="mt-3 text-2xl font-bold">{data.platform.books.toLocaleString("en-BD")}</p>
              </article>
              <article className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4">
                <div className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]"><Bell className="h-4 w-4" aria-hidden="true" />Active price alerts</div>
                <p className="mt-3 text-2xl font-bold">{data.platform.activeAlerts.toLocaleString("en-BD")}</p>
              </article>
              <article className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4">
                <div className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]"><Store className="h-4 w-4" aria-hidden="true" />Enabled retailers</div>
                <p className="mt-3 text-2xl font-bold">{data.platform.enabledStores} / {data.platform.totalStores}</p>
              </article>
            </div>
          )}

          <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Operations summary">
            <article className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4"><div className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]"><Activity className="h-4 w-4" aria-hidden="true" />Scraper runs</div><p className="mt-3 text-2xl font-bold">{data.totals.scraperRuns.toLocaleString("en-BD")}</p><p className="mt-1 text-xs text-[var(--color-text-muted)]">In the last {data.windowDays} days</p></article>
            <article className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4"><div className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]"><AlertTriangle className="h-4 w-4" aria-hidden="true" />Scraper failures</div><p className="mt-3 text-2xl font-bold">{data.totals.scraperFailures.toLocaleString("en-BD")}</p><p className="mt-1 text-xs text-[var(--color-text-muted)]">Safe error categories only</p></article>
            <article className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4"><div className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]"><Database className="h-4 w-4" aria-hidden="true" />Active cached listings</div><p className="mt-3 text-2xl font-bold">{data.totals.activeCacheRows.toLocaleString("en-BD")}</p><p className="mt-1 text-xs text-[var(--color-text-muted)]">Unexpired search rows</p></article>
            <article className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4"><div className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]"><Server className="h-4 w-4" aria-hidden="true" />Dependencies</div><div className="mt-3 flex flex-wrap gap-2"><span className="inline-flex items-center gap-1.5 text-xs"><ShieldCheck className="h-4 w-4" aria-hidden="true" />DB <HealthPill value={data.health.database} /></span><span className="inline-flex items-center gap-1.5 text-xs">Redis <HealthPill value={data.health.redis} /></span></div><p className="mt-2 text-xs text-[var(--color-text-muted)]">Workers {data.health.workersConfigured ? "enabled" : "disabled"}</p></article>
          </div>

          <section className="mb-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4 sm:p-5" aria-labelledby="stores-title">
            <div className="mb-4">
              <h2 id="stores-title" className="text-lg font-bold">Participating retailers</h2>
              <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                Turning a retailer ON includes it in search and price-alert monitoring. Keep Rokomari and BoiBazar OFF until data permission is confirmed.
              </p>
            </div>
            <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Bookshop scraper health table">
              <table className="w-full min-w-[780px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--color-border)] text-xs uppercase tracking-wide text-[var(--color-text-muted)]">
                    <th scope="col" className="p-3">Bookshop</th>
                    <th scope="col" className="p-3">Access</th>
                    <th scope="col" className="p-3">Health</th>
                    <th scope="col" className="p-3">Runs</th>
                    <th scope="col" className="p-3">Valid results</th>
                    <th scope="col" className="p-3">Avg. latency</th>
                    <th scope="col" className="p-3">Last success</th>
                  </tr>
                </thead>
                <tbody>
                  {data.stores.map((store) => (
                    <tr key={store.site} className="border-b border-[var(--color-border)] last:border-0">
                      <th scope="row" className="p-3 font-semibold">{store.label ?? store.site}</th>
                      <td className="p-3">
                        {isAdmin ? (
                          <button
                            type="button"
                            role="switch"
                            aria-checked={store.enabled}
                            aria-label={`Toggle ${store.label ?? store.site}`}
                            disabled={togglingSite === store.site}
                            onClick={() => handleToggleStore(store.site, !store.enabled)}
                            className={`inline-flex min-h-9 items-center gap-2 rounded-full border px-3 text-xs font-semibold transition ${
                              store.enabled
                                ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-[var(--color-on-primary)]"
                                : "border-[var(--color-border)] bg-[var(--color-bg-muted)] text-[var(--color-text-secondary)]"
                            } disabled:opacity-50`}
                          >
                            {togglingSite === store.site ? "Saving…" : store.enabled ? "ON" : "OFF"}
                          </button>
                        ) : (
                          <span className="text-xs font-semibold">{store.enabled ? "ON" : "OFF"}</span>
                        )}
                      </td>
                      <td className="p-3"><StoreStatusBadge store={store} /></td>
                      <td className="p-3">{store.runs.toLocaleString("en-BD")}</td>
                      <td className="p-3">{store.validResultRate === null ? "—" : `${Math.round(store.validResultRate * 100)}%`} <span className="text-xs text-[var(--color-text-muted)]">({store.validResultCount}/{store.resultCount})</span></td>
                      <td className="p-3">{store.averageLatencyMs === null ? "—" : `${store.averageLatencyMs.toLocaleString("en-BD")} ms`}</td>
                      <td className="p-3 text-xs">{formatDate(store.lastSuccessAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {isAdmin && promotions && (
            <section className="mb-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4 sm:p-5" aria-labelledby="promotions-title">
              <div className="mb-4 flex items-center gap-2">
                <Megaphone className="h-5 w-5 text-[var(--color-primary)]" aria-hidden="true" />
                <div>
                  <h2 id="promotions-title" className="text-lg font-bold">Sponsored banners, promotions & entry modal</h2>
                  <p className="text-sm text-[var(--color-text-secondary)]">Paid placements are displayed separately from organic search results and never affect ranking.</p>
                </div>
              </div>

              <div className="grid gap-5 lg:grid-cols-2">
                {(["home_sponsor_banner", "search_sponsor_banner"] as const).map((key) => {
                  const banner = promotions[key];
                  return (
                    <div key={key} className="space-y-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-muted)]/40 p-4">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-semibold">{key === "home_sponsor_banner" ? "Home page sponsor banner" : "Search page bottom sponsor banner"}</h3>
                        <label className="flex items-center gap-2 text-xs font-medium">
                          <input
                            type="checkbox"
                            checked={banner.enabled}
                            onChange={(e) => setPromotions({ ...promotions, [key]: { ...banner, enabled: e.target.checked } })}
                            className="accent-[var(--color-primary)]"
                          />
                          Enabled
                        </label>
                      </div>
                      <input
                        type="url"
                        placeholder="Image URL (https://...)"
                        value={banner.imageUrl}
                        onChange={(e) => setPromotions({ ...promotions, [key]: { ...banner, imageUrl: e.target.value } })}
                        className="min-h-10 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] px-3 text-sm"
                      />
                      <input
                        type="url"
                        placeholder="Destination URL (https://...)"
                        value={banner.destinationUrl}
                        onChange={(e) => setPromotions({ ...promotions, [key]: { ...banner, destinationUrl: e.target.value } })}
                        className="min-h-10 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] px-3 text-sm"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          placeholder="Optional title"
                          value={banner.title}
                          onChange={(e) => setPromotions({ ...promotions, [key]: { ...banner, title: e.target.value } })}
                          className="min-h-10 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] px-3 text-sm"
                        />
                        <input
                          type="text"
                          placeholder="Alt text"
                          value={banner.altText}
                          onChange={(e) => setPromotions({ ...promotions, [key]: { ...banner, altText: e.target.value } })}
                          className="min-h-10 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] px-3 text-sm"
                        />
                      </div>
                      <button
                        type="button"
                        disabled={savingPromo === key}
                        onClick={() => handleSavePromotion(key, banner)}
                        className="min-h-10 rounded-lg bg-[var(--color-primary)] px-4 text-xs font-semibold text-[var(--color-on-primary)] disabled:opacity-50"
                      >
                        {savingPromo === key ? "Saving…" : "Save banner"}
                      </button>
                    </div>
                  );
                })}

                <div className="space-y-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-muted)]/40 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold">Home promotional placement</h3>
                    <label className="flex items-center gap-2 text-xs font-medium">
                      <input
                        type="checkbox"
                        checked={promotions.home_promo_placement.enabled}
                        onChange={(e) => setPromotions({ ...promotions, home_promo_placement: { ...promotions.home_promo_placement, enabled: e.target.checked } })}
                        className="accent-[var(--color-primary)]"
                      />
                      Enabled
                    </label>
                  </div>
                  <input
                    type="text"
                    placeholder="Promotion title"
                    value={promotions.home_promo_placement.title}
                    onChange={(e) => setPromotions({ ...promotions, home_promo_placement: { ...promotions.home_promo_placement, title: e.target.value } })}
                    className="min-h-10 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] px-3 text-sm"
                  />
                  <textarea
                    rows={2}
                    placeholder="Short description"
                    value={promotions.home_promo_placement.description}
                    onChange={(e) => setPromotions({ ...promotions, home_promo_placement: { ...promotions.home_promo_placement, description: e.target.value } })}
                    className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] p-2.5 text-sm"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="url"
                      placeholder="Destination URL (https://...)"
                      value={promotions.home_promo_placement.destinationUrl}
                      onChange={(e) => setPromotions({ ...promotions, home_promo_placement: { ...promotions.home_promo_placement, destinationUrl: e.target.value } })}
                      className="min-h-10 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] px-3 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="CTA label (e.g. View offer)"
                      value={promotions.home_promo_placement.ctaLabel}
                      onChange={(e) => setPromotions({ ...promotions, home_promo_placement: { ...promotions.home_promo_placement, ctaLabel: e.target.value } })}
                      className="min-h-10 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] px-3 text-sm"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={savingPromo === "home_promo_placement"}
                    onClick={() => handleSavePromotion("home_promo_placement", promotions.home_promo_placement)}
                    className="min-h-10 rounded-lg bg-[var(--color-primary)] px-4 text-xs font-semibold text-[var(--color-on-primary)] disabled:opacity-50"
                  >
                    {savingPromo === "home_promo_placement" ? "Saving…" : "Save promotion"}
                  </button>
                </div>

                <div className="space-y-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-muted)]/40 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold">Visitor entry modal</h3>
                    <label className="flex items-center gap-2 text-xs font-medium">
                      <input
                        type="checkbox"
                        checked={promotions.entry_modal.enabled}
                        onChange={(e) => setPromotions({ ...promotions, entry_modal: { ...promotions.entry_modal, enabled: e.target.checked } })}
                        className="accent-[var(--color-primary)]"
                      />
                      Enabled
                    </label>
                  </div>
                  <input
                    type="text"
                    placeholder="Modal title"
                    value={promotions.entry_modal.title}
                    onChange={(e) => setPromotions({ ...promotions, entry_modal: { ...promotions.entry_modal, title: e.target.value } })}
                    className="min-h-10 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] px-3 text-sm"
                  />
                  <textarea
                    rows={2}
                    placeholder="Modal message"
                    value={promotions.entry_modal.description}
                    onChange={(e) => setPromotions({ ...promotions, entry_modal: { ...promotions.entry_modal, description: e.target.value } })}
                    className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] p-2.5 text-sm"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="url"
                      placeholder="Image URL (optional)"
                      value={promotions.entry_modal.imageUrl}
                      onChange={(e) => setPromotions({ ...promotions, entry_modal: { ...promotions.entry_modal, imageUrl: e.target.value } })}
                      className="min-h-10 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] px-3 text-sm"
                    />
                    <input
                      type="url"
                      placeholder="CTA URL (optional)"
                      value={promotions.entry_modal.destinationUrl}
                      onChange={(e) => setPromotions({ ...promotions, entry_modal: { ...promotions.entry_modal, destinationUrl: e.target.value } })}
                      className="min-h-10 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-card)] px-3 text-sm"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={savingPromo === "entry_modal"}
                    onClick={() => handleSavePromotion("entry_modal", promotions.entry_modal)}
                    className="min-h-10 rounded-lg bg-[var(--color-primary)] px-4 text-xs font-semibold text-[var(--color-on-primary)] disabled:opacity-50"
                  >
                    {savingPromo === "entry_modal" ? "Saving…" : "Save modal"}
                  </button>
                </div>
              </div>
            </section>
          )}

          <div className="grid gap-6 lg:grid-cols-2">
            <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4 sm:p-5" aria-labelledby="queues-title">
              <h2 id="queues-title" className="text-lg font-bold">Queue health</h2>
              <p className="mt-1 text-sm text-[var(--color-text-secondary)]">Counts come from Redis and are empty when a queue is unavailable.</p>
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
              <div className="mt-4 text-sm text-[var(--color-text-secondary)]">
                <p className="font-semibold text-[var(--color-text-primary)]">Alert email outbox</p>
                {Object.keys(data.totals.outboxByStatus).length ? (
                  <ul className="mt-2 flex flex-wrap gap-3">
                    {Object.entries(data.totals.outboxByStatus).map(([status, count]) => (
                      <li key={status}><span className="capitalize">{status.replaceAll("_", " ")}</span>: {count.toLocaleString("en-BD")}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1">No notification records yet.</p>
                )}
              </div>
              {data.alertDelivery && (
                <div className="mt-4 border-t border-[var(--color-border)] pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-semibold text-[var(--color-text-primary)]">Needs operator review</h3>
                    <span className="text-xs text-[var(--color-text-muted)]">{data.alertDelivery.needsReviewCount} item(s)</span>
                  </div>
                  {data.alertDelivery.items.length ? (
                    <ul className="mt-2 divide-y divide-[var(--color-border)]">
                      {data.alertDelivery.items.map((item) => (
                        <li key={item.reference} className="flex flex-wrap justify-between gap-2 py-2 text-xs">
                          <span>Ref. {item.reference} · {item.status.replaceAll("_", " ")} · {item.attempts} attempt(s)</span>
                          <span>{formatDate(item.updatedAt)}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-sm">No delivery items need review.</p>
                  )}
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4 sm:p-5" aria-labelledby="failures-title">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 id="failures-title" className="text-lg font-bold">Recent scraper failures</h2>
                  <p className="mt-1 text-sm text-[var(--color-text-secondary)]">Technical error messages and queries are never shown here.</p>
                </div>
                {data.failures && <p className="text-xs text-[var(--color-text-muted)]">Page {data.failures.page} of {Math.max(1, data.failures.totalPages)}</p>}
              </div>
              {data.failures?.items.length ? (
                <ul className="mt-4 divide-y divide-[var(--color-border)]">
                  {data.failures.items.map((failure, index) => (
                    <li key={`${failure.site}-${failure.at}-${index}`} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                      <span className="font-semibold capitalize">{failure.site}</span>
                      <span className="rounded-full bg-[var(--color-warning-soft)] px-2.5 py-1 text-xs font-medium text-[var(--color-warning)]">{failure.category.replaceAll("_", " ")}</span>
                      <span className="text-xs text-[var(--color-text-muted)]">{formatDate(failure.at)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 rounded-xl bg-[var(--color-bg-muted)] p-4 text-sm text-[var(--color-text-secondary)]">No scraper failures in this window.</p>
              )}
              {data.failures && data.failures.totalPages > 1 && (
                <div className="mt-3 flex justify-between">
                  <button type="button" disabled={page <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))} className="min-h-11 rounded-lg border border-[var(--color-border)] px-3 text-sm disabled:opacity-50">Previous</button>
                  <button type="button" disabled={page >= data.failures.totalPages} onClick={() => setPage((value) => Math.min(data.failures!.totalPages, value + 1))} className="min-h-11 rounded-lg border border-[var(--color-border)] px-3 text-sm disabled:opacity-50">Next</button>
                </div>
              )}
            </section>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            {data.searchAnalytics && (
              <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4 sm:p-5" aria-labelledby="search-analytics-title">
                <div className="flex items-center gap-2">
                  <Search className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
                  <h2 id="search-analytics-title" className="text-lg font-bold">Aggregated search insights</h2>
                </div>
                <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                  {data.searchAnalytics.totalSearches.toLocaleString("en-BD")} searches in the last {data.windowDays} days.
                </p>
                {data.searchAnalytics.topQueries.length > 0 ? (
                  <ul className="mt-4 divide-y divide-[var(--color-border)]">
                    {data.searchAnalytics.topQueries.map((item) => (
                      <li key={item.query} className="flex items-center justify-between py-2 text-sm">
                        <span className="font-medium">{item.query}</span>
                        <span className="text-xs text-[var(--color-text-secondary)]">{item.count} searches</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-4 rounded-xl bg-[var(--color-bg-muted)] p-4 text-sm text-[var(--color-text-secondary)]">No search history recorded in this window.</p>
                )}
              </section>
            )}

            {data.auditLogs && (
              <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4 sm:p-5" aria-labelledby="audit-title">
                <h2 id="audit-title" className="text-lg font-bold">Recent admin audit log</h2>
                <p className="mt-1 text-sm text-[var(--color-text-secondary)]">Tracks sensitive admin configuration changes.</p>
                {data.auditLogs.length > 0 ? (
                  <ul className="mt-4 divide-y divide-[var(--color-border)]">
                    {data.auditLogs.map((entry) => (
                      <li key={entry.id} className="py-2.5 text-xs">
                        <div className="flex items-center justify-between gap-2 font-semibold text-[var(--color-text-primary)]">
                          <span>{entry.action} · {entry.target}</span>
                          <span className="font-normal text-[var(--color-text-muted)]">{formatDate(entry.createdAt)}</span>
                        </div>
                        {entry.summary && <p className="mt-0.5 text-[var(--color-text-secondary)]">{entry.summary}</p>}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-4 rounded-xl bg-[var(--color-bg-muted)] p-4 text-sm text-[var(--color-text-secondary)]">No admin actions recorded yet.</p>
                )}
              </section>
            )}
          </div>

          <p className="mt-5 text-right text-xs text-[var(--color-text-muted)]" role="status" aria-live="polite">Updated {formatDate(data.generatedAt)} · access level: {data.role.toLowerCase()}</p>
        </>
      )}
    </section>
  );
}
