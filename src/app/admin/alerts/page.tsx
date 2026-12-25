"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/axios";
import { formatTaka } from "@/lib/format";

interface AdminAlertsResponse {
  page: number;
  total: number;
  totalPages: number;
  summary: {
    total: number;
    active: number;
    triggered: number;
    outboxByStatus: Record<string, number>;
  };
  needsReview: Array<{ reference: string; status: string; attempts: number; updatedAt: string }>;
  items: Array<{
    id: string;
    title: string;
    author: string | null;
    targetPrice: number;
    lastKnownPrice: number | null;
    site: string | null;
    isActive: boolean;
    checkStatus: string;
    notificationStatus: string;
    createdAt: string;
  }>;
}

export default function AdminAlertsPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, refetch } = useQuery<AdminAlertsResponse>({
    queryKey: ["admin", "alerts", page],
    queryFn: () => api.get<AdminAlertsResponse>("/api/admin/alerts", { params: { page, limit: 20 } }).then((r) => r.data),
  });

  return (
    <section className="space-y-6" aria-labelledby="admin-alerts-title">
      <div>
        <h1 id="admin-alerts-title" className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)]">
          Price Alerts
        </h1>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          Book-level price alert monitoring and notification delivery status (user emails are hidden).
        </p>
      </div>

      {isLoading && <p className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-5 text-sm">Loading price alerts…</p>}
      {isError && (
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-5">
          <p className="text-sm font-semibold">Failed to load price alerts.</p>
          <button type="button" onClick={() => void refetch()} className="mt-2 text-sm font-semibold text-[var(--color-primary)] underline">Retry</button>
        </div>
      )}

      {data && !isLoading && (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4">
              <p className="text-xs text-[var(--color-text-secondary)]">Total alerts</p>
              <p className="mt-2 text-2xl font-bold">{data.summary.total.toLocaleString("en-BD")}</p>
            </div>
            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4">
              <p className="text-xs text-[var(--color-text-secondary)]">Active monitoring</p>
              <p className="mt-2 text-2xl font-bold">{data.summary.active.toLocaleString("en-BD")}</p>
            </div>
            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4">
              <p className="text-xs text-[var(--color-text-secondary)]">Triggered</p>
              <p className="mt-2 text-2xl font-bold">{data.summary.triggered.toLocaleString("en-BD")}</p>
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-5">
            <h2 className="text-base font-bold">Notification outbox</h2>
            {Object.keys(data.summary.outboxByStatus).length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-3 text-xs">
                {Object.entries(data.summary.outboxByStatus).map(([status, count]) => (
                  <span key={status} className="rounded-full bg-[var(--color-bg-muted)] px-3 py-1 font-medium">
                    {status}: <strong>{count}</strong>
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-2 text-sm text-[var(--color-text-secondary)]">No email notifications queued yet.</p>
            )}
            {data.needsReview.length > 0 && (
              <div className="mt-4 border-t border-[var(--color-border)] pt-3">
                <p className="text-xs font-semibold text-[var(--color-warning)]">Needs review ({data.needsReview.length})</p>
                <ul className="mt-2 space-y-1 text-xs text-[var(--color-text-secondary)]">
                  {data.needsReview.map((item) => (
                    <li key={item.reference}>Ref. {item.reference} · {item.status} · {item.attempts} attempts</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4">
            {data.items.length === 0 ? (
              <p className="py-8 text-center text-sm text-[var(--color-text-secondary)]">No price alerts created yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[var(--color-border)] text-xs uppercase text-[var(--color-text-muted)]">
                      <th className="p-3">Book</th>
                      <th className="p-3">Target</th>
                      <th className="p-3">Last observed</th>
                      <th className="p-3">Check status</th>
                      <th className="p-3">Notification</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.items.map((alert) => (
                      <tr key={alert.id} className="border-b border-[var(--color-border)] last:border-0">
                        <td className="p-3">
                          <p className="font-medium text-[var(--color-text-primary)]">{alert.title}</p>
                          {alert.author && <p className="text-xs text-[var(--color-text-muted)]">{alert.author}</p>}
                        </td>
                        <td className="p-3 font-semibold">{formatTaka(alert.targetPrice)}</td>
                        <td className="p-3">{alert.lastKnownPrice !== null ? formatTaka(alert.lastKnownPrice) : "—"}</td>
                        <td className="p-3 text-xs">{alert.checkStatus}</td>
                        <td className="p-3 text-xs">{alert.notificationStatus}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {data.totalPages > 1 && (
              <div className="mt-4 flex items-center justify-between border-t border-[var(--color-border)] pt-4 text-xs">
                <span>Page {data.page} of {data.totalPages}</span>
                <div className="flex gap-2">
                  <button type="button" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="min-h-10 rounded-lg border border-[var(--color-border)] px-3 font-semibold disabled:opacity-50">Previous</button>
                  <button type="button" disabled={page >= data.totalPages} onClick={() => setPage((p) => p + 1)} className="min-h-10 rounded-lg border border-[var(--color-border)] px-3 font-semibold disabled:opacity-50">Next</button>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}
