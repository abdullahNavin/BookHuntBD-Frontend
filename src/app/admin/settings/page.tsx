"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/axios";
import { useApiCapabilities } from "@/hooks/useApiCapabilities";

interface AuditLogResponse {
  page: number;
  total: number;
  totalPages: number;
  items: Array<{
    id: string;
    actorId: string;
    action: string;
    target: string;
    summary: string | null;
    createdAt: string;
  }>;
}

export default function AdminSettingsPage() {
  const [page, setPage] = useState(1);
  const { data: capabilities } = useApiCapabilities();
  const { data: audit, isLoading } = useQuery<AuditLogResponse>({
    queryKey: ["admin", "audit-logs", page],
    queryFn: () => api.get<AuditLogResponse>("/api/admin/audit-logs", { params: { page, limit: 20 } }).then((r) => r.data),
  });

  return (
    <section className="space-y-6" aria-labelledby="admin-settings-title">
      <div>
        <h1 id="admin-settings-title" className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)]">
          Settings & Audit Log
        </h1>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          Runtime feature flags and administrative action audit trail.
        </p>
      </div>

      {capabilities && (
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-5">
          <h2 className="text-base font-bold">Runtime configuration</h2>
          <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
            <div className="rounded-xl bg-[var(--color-bg-muted)]/60 p-3">
              <dt className="text-xs text-[var(--color-text-muted)]">Maintenance mode</dt>
              <dd className="mt-1 font-semibold">{capabilities.maintenance?.enabled ? "Enabled" : "Off"}</dd>
            </div>
            <div className="rounded-xl bg-[var(--color-bg-muted)]/60 p-3">
              <dt className="text-xs text-[var(--color-text-muted)]">Stable listing IDs & price drops</dt>
              <dd className="mt-1 font-semibold">{capabilities.capabilities.stableListingIds ? "Enabled" : "Disabled"}</dd>
            </div>
            <div className="rounded-xl bg-[var(--color-bg-muted)]/60 p-3">
              <dt className="text-xs text-[var(--color-text-muted)]">Click-out tracking</dt>
              <dd className="mt-1 font-semibold">{capabilities.capabilities.clickOuts ? "Enabled" : "Disabled"}</dd>
            </div>
            <div className="rounded-xl bg-[var(--color-bg-muted)]/60 p-3">
              <dt className="text-xs text-[var(--color-text-muted)]">Autocomplete</dt>
              <dd className="mt-1 font-semibold">{capabilities.capabilities.autocomplete ? "Enabled" : "Disabled"}</dd>
            </div>
          </dl>
        </div>
      )}

      <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-5">
        <h2 className="text-base font-bold">Admin audit log</h2>
        {isLoading && <p className="mt-3 text-sm text-[var(--color-text-secondary)]">Loading audit log…</p>}
        {audit && !isLoading && (
          <>
            {audit.items.length === 0 ? (
              <p className="mt-3 text-sm text-[var(--color-text-secondary)]">No admin actions recorded yet.</p>
            ) : (
              <ul className="mt-4 divide-y divide-[var(--color-border)]">
                {audit.items.map((entry) => (
                  <li key={entry.id} className="py-3 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2 font-semibold text-[var(--color-text-primary)]">
                      <span>{entry.action} · {entry.target}</span>
                      <span className="font-normal text-[var(--color-text-muted)]">
                        {new Intl.DateTimeFormat("en-BD", { dateStyle: "medium", timeStyle: "short" }).format(new Date(entry.createdAt))}
                      </span>
                    </div>
                    {entry.summary && <p className="mt-1 text-[var(--color-text-secondary)]">{entry.summary}</p>}
                  </li>
                ))}
              </ul>
            )}

            {audit.totalPages > 1 && (
              <div className="mt-4 flex items-center justify-between border-t border-[var(--color-border)] pt-4 text-xs">
                <span>Page {audit.page} of {audit.totalPages}</span>
                <div className="flex gap-2">
                  <button type="button" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="min-h-10 rounded-lg border border-[var(--color-border)] px-3 font-semibold disabled:opacity-50">Previous</button>
                  <button type="button" disabled={page >= audit.totalPages} onClick={() => setPage((p) => p + 1)} className="min-h-10 rounded-lg border border-[var(--color-border)] px-3 font-semibold disabled:opacity-50">Next</button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
