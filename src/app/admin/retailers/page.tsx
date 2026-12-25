"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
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
};

type OverviewStoresResponse = {
  role: "VIEWER" | "ADMIN";
  stores: StoreHealth[];
};

function formatDate(value: string | null) {
  if (!value) return "No successful run recorded";
  return new Intl.DateTimeFormat("en-BD", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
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

export default function AdminRetailersPage() {
  const [togglingSite, setTogglingSite] = useState<string | null>(null);
  const { data, isLoading, isError, refetch } = useQuery<OverviewStoresResponse>({
    queryKey: ["admin", "retailers"],
    queryFn: () => api.get<OverviewStoresResponse>("/api/admin/overview", { params: { days: 7 } }).then((r) => r.data),
  });

  const handleToggle = async (site: string, nextEnabled: boolean) => {
    setTogglingSite(site);
    try {
      await api.patch(`/api/admin/stores/${site}`, { enabled: nextEnabled });
      toast.success(`${site} ${nextEnabled ? "enabled" : "disabled"}`);
      queryClient.invalidateQueries({ queryKey: ["api-capabilities"] });
      await refetch();
    } catch {
      toast.error(`Could not update ${site}`);
    } finally {
      setTogglingSite(null);
    }
  };

  return (
    <section className="space-y-6" aria-labelledby="admin-retailers-title">
      <div>
        <h1 id="admin-retailers-title" className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)]">
          Retailer Management
        </h1>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          Turning a retailer ON includes it in search and price-alert monitoring. Keep Rokomari and BoiBazar OFF until data permission is confirmed.
        </p>
      </div>

      {isLoading && <p className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-5 text-sm">Loading retailers…</p>}
      {isError && (
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-5">
          <p className="text-sm font-semibold">Failed to load retailers.</p>
          <button type="button" onClick={() => void refetch()} className="mt-2 text-sm font-semibold text-[var(--color-primary)] underline">Retry</button>
        </div>
      )}

      {data && !isLoading && (
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4 sm:p-5">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--color-border)] text-xs uppercase tracking-wide text-[var(--color-text-muted)]">
                  <th className="p-3">Bookshop</th>
                  <th className="p-3">Access</th>
                  <th className="p-3">Health</th>
                  <th className="p-3">Runs (7d)</th>
                  <th className="p-3">Valid rate</th>
                  <th className="p-3">Avg. latency</th>
                  <th className="p-3">Last success</th>
                </tr>
              </thead>
              <tbody>
                {data.stores.map((store) => (
                  <tr key={store.site} className="border-b border-[var(--color-border)] last:border-0">
                    <th scope="row" className="p-3 font-semibold">{store.label ?? store.site}</th>
                    <td className="p-3">
                      {data.role === "ADMIN" ? (
                        <button
                          type="button"
                          role="switch"
                          aria-checked={store.enabled}
                          aria-label={`Toggle ${store.label ?? store.site}`}
                          disabled={togglingSite === store.site}
                          onClick={() => void handleToggle(store.site, !store.enabled)}
                          className={`inline-flex min-h-9 items-center rounded-full border px-3.5 text-xs font-semibold transition ${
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
                    <td className="p-3">
                      {store.validResultRate === null ? "—" : `${Math.round(store.validResultRate * 100)}%`}
                      <span className="ml-1 text-xs text-[var(--color-text-muted)]">({store.validResultCount}/{store.resultCount})</span>
                    </td>
                    <td className="p-3">{store.averageLatencyMs === null ? "—" : `${store.averageLatencyMs.toLocaleString("en-BD")} ms`}</td>
                    <td className="p-3 text-xs">{formatDate(store.lastSuccessAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
