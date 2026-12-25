"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/axios";

interface AnalyticsResponse {
  windowDays: number;
  totalSearches: number;
  cachedSearches: number;
  zeroResultSearches: number;
  topQueries: Array<{ query: string; count: number; avgResults: number }>;
}

export default function AdminAnalyticsPage() {
  const [days, setDays] = useState(7);
  const { data, isLoading, isError, refetch } = useQuery<AnalyticsResponse>({
    queryKey: ["admin", "analytics", days],
    queryFn: () => api.get<AnalyticsResponse>("/api/admin/analytics", { params: { days } }).then((r) => r.data),
  });

  return (
    <section className="space-y-6" aria-labelledby="admin-analytics-title">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 id="admin-analytics-title" className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)]">
            Search Analytics
          </h1>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            Aggregated, privacy-safe search insights (retained for 90 days).
          </p>
        </div>
        <select
          aria-label="Reporting window"
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
          className="min-h-11 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] px-3 text-sm"
        >
          <option value={1}>24 hours</option>
          <option value={7}>7 days</option>
          <option value={30}>30 days</option>
        </select>
      </div>

      {isLoading && <p className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-5 text-sm">Loading analytics…</p>}
      {isError && (
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-5">
          <p className="text-sm font-semibold">Failed to load analytics.</p>
          <button type="button" onClick={() => void refetch()} className="mt-2 text-sm font-semibold text-[var(--color-primary)] underline">Retry</button>
        </div>
      )}

      {data && !isLoading && (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4">
              <p className="text-xs text-[var(--color-text-secondary)]">Total searches</p>
              <p className="mt-2 text-2xl font-bold">{data.totalSearches.toLocaleString("en-BD")}</p>
            </div>
            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4">
              <p className="text-xs text-[var(--color-text-secondary)]">Cache hit rate</p>
              <p className="mt-2 text-2xl font-bold">
                {data.totalSearches > 0 ? `${Math.round((data.cachedSearches / data.totalSearches) * 100)}%` : "—"}
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4">
              <p className="text-xs text-[var(--color-text-secondary)]">Zero-result searches</p>
              <p className="mt-2 text-2xl font-bold">{data.zeroResultSearches.toLocaleString("en-BD")}</p>
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-5">
            <h2 className="text-base font-bold">Top searched queries</h2>
            {data.topQueries.length === 0 ? (
              <p className="mt-4 text-sm text-[var(--color-text-secondary)]">No search history recorded in this window.</p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[var(--color-border)] text-xs uppercase text-[var(--color-text-muted)]">
                      <th className="p-3">Normalized query</th>
                      <th className="p-3">Searches</th>
                      <th className="p-3">Avg. listings</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.topQueries.map((row) => (
                      <tr key={row.query} className="border-b border-[var(--color-border)] last:border-0">
                        <td className="p-3 font-medium">{row.query}</td>
                        <td className="p-3">{row.count}</td>
                        <td className="p-3">{row.avgResults}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}
