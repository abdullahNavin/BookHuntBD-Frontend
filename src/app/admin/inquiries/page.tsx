"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/axios";

interface Inquiry {
  id: string;
  name: string;
  email: string;
  category: string;
  message: string;
  status: "NEW" | "REVIEWED" | "ARCHIVED";
  createdAt: string;
}

interface InquiriesResponse {
  page: number;
  total: number;
  totalPages: number;
  items: Inquiry[];
}

export default function AdminInquiriesPage() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string>("");

  const { data, isLoading, isError, refetch } = useQuery<InquiriesResponse>({
    queryKey: ["admin", "inquiries", page, statusFilter],
    queryFn: () =>
      api
        .get<InquiriesResponse>("/api/admin/inquiries", {
          params: { page, limit: 20, status: statusFilter || undefined },
        })
        .then((r) => r.data),
  });

  const updateStatus = async (id: string, status: Inquiry["status"]) => {
    try {
      await api.patch(`/api/admin/inquiries/${id}`, { status });
      toast.success(`Inquiry marked ${status.toLowerCase()}`);
      await refetch();
    } catch {
      toast.error("Could not update inquiry status");
    }
  };

  return (
    <section className="space-y-6" aria-labelledby="admin-inquiries-title">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 id="admin-inquiries-title" className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)]">
            Contact Inquiries
          </h1>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            General messages, support requests, and retailer partnership inquiries submitted via `/contact`.
          </p>
        </div>
        <select
          aria-label="Filter inquiries by status"
          value={statusFilter}
          onChange={(e) => {
            setPage(1);
            setStatusFilter(e.target.value);
          }}
          className="min-h-11 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] px-3 text-sm"
        >
          <option value="">All statuses</option>
          <option value="NEW">New</option>
          <option value="REVIEWED">Reviewed</option>
          <option value="ARCHIVED">Archived</option>
        </select>
      </div>

      {isLoading && <p className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-5 text-sm">Loading inquiries…</p>}
      {isError && (
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-5">
          <p className="text-sm font-semibold">Failed to load inquiries.</p>
          <button type="button" onClick={() => void refetch()} className="mt-2 text-sm font-semibold text-[var(--color-primary)] underline">Retry</button>
        </div>
      )}

      {data && !isLoading && (
        <div className="space-y-4">
          {data.items.length === 0 ? (
            <p className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-8 text-center text-sm text-[var(--color-text-secondary)]">
              No contact inquiries found.
            </p>
          ) : (
            data.items.map((inq) => (
              <article key={inq.id} className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[var(--color-primary-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--color-primary)]">
                        {inq.category}
                      </span>
                      <span className="rounded-full bg-[var(--color-bg-muted)] px-2.5 py-0.5 text-xs font-medium text-[var(--color-text-secondary)]">
                        {inq.status}
                      </span>
                    </div>
                    <h2 className="mt-2 text-base font-semibold text-[var(--color-text-primary)]">
                      {inq.name} <span className="text-xs font-normal text-[var(--color-text-secondary)]">({inq.email})</span>
                    </h2>
                    <p className="text-xs text-[var(--color-text-muted)]">
                      {new Intl.DateTimeFormat("en-BD", { dateStyle: "medium", timeStyle: "short" }).format(new Date(inq.createdAt))}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {(["NEW", "REVIEWED", "ARCHIVED"] as const).map((status) => (
                      <button
                        key={status}
                        type="button"
                        disabled={inq.status === status}
                        onClick={() => void updateStatus(inq.id, status)}
                        className="min-h-9 rounded-lg border border-[var(--color-border)] px-3 text-xs font-semibold disabled:bg-[var(--color-primary)] disabled:text-[var(--color-on-primary)]"
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>
                <p className="mt-3 whitespace-pre-wrap rounded-xl bg-[var(--color-bg-muted)]/60 p-3.5 text-sm leading-6 text-[var(--color-text-primary)]">
                  {inq.message}
                </p>
              </article>
            ))
          )}

          {data.totalPages > 1 && (
            <div className="flex items-center justify-between pt-2 text-xs">
              <span>Page {data.page} of {data.totalPages}</span>
              <div className="flex gap-2">
                <button type="button" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="min-h-10 rounded-lg border border-[var(--color-border)] px-3 font-semibold disabled:opacity-50">Previous</button>
                <button type="button" disabled={page >= data.totalPages} onClick={() => setPage((p) => p + 1)} className="min-h-10 rounded-lg border border-[var(--color-border)] px-3 font-semibold disabled:opacity-50">Next</button>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
