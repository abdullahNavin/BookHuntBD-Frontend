"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { api } from "@/lib/axios";

interface BookItem {
  id: string;
  title: string;
  author: string | null;
  publisher: string | null;
  isbn13: string | null;
  edition: string | null;
  format: string | null;
  listingsCount: number;
  alertsCount: number;
  updatedAt: string;
}

interface AdminBooksResponse {
  page: number;
  total: number;
  totalPages: number;
  summary: { canonicalBooks: number; listings: number; activeCacheRows: number };
  items: BookItem[];
}

export default function AdminBooksPage() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [query, setQuery] = useState("");

  const { data, isLoading, isError, refetch } = useQuery<AdminBooksResponse>({
    queryKey: ["admin", "books", page, query],
    queryFn: () =>
      api.get<AdminBooksResponse>("/api/admin/books", { params: { page, limit: 20, query: query || undefined } }).then((r) => r.data),
  });

  return (
    <section className="space-y-6" aria-labelledby="admin-books-title">
      <div>
        <h1 id="admin-books-title" className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)]">
          Books Management
        </h1>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          Canonical book records matched by ISBN and linked retailer listings.
        </p>
      </div>

      {data && (
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4">
            <p className="text-xs text-[var(--color-text-secondary)]">Canonical books</p>
            <p className="mt-2 text-2xl font-bold">{data.summary.canonicalBooks.toLocaleString("en-BD")}</p>
          </div>
          <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4">
            <p className="text-xs text-[var(--color-text-secondary)]">Observed retailer listings</p>
            <p className="mt-2 text-2xl font-bold">{data.summary.listings.toLocaleString("en-BD")}</p>
          </div>
          <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4">
            <p className="text-xs text-[var(--color-text-secondary)]">Active search cache rows</p>
            <p className="mt-2 text-2xl font-bold">{data.summary.activeCacheRows.toLocaleString("en-BD")}</p>
          </div>
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setPage(1);
          setQuery(searchInput.trim());
        }}
        className="flex flex-wrap gap-2"
      >
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" aria-hidden="true" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Filter by title, author, or ISBN-13…"
            className="min-h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] pl-9 pr-3 text-sm"
          />
        </div>
        <button type="submit" className="min-h-11 rounded-xl bg-[var(--color-primary)] px-4 text-sm font-semibold text-[var(--color-on-primary)]">
          Filter
        </button>
        {query && (
          <button
            type="button"
            onClick={() => {
              setSearchInput("");
              setQuery("");
              setPage(1);
            }}
            className="min-h-11 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] px-4 text-sm font-medium text-[var(--color-text-secondary)]"
          >
            Clear
          </button>
        )}
      </form>

      {isLoading && <p className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-5 text-sm">Loading books…</p>}
      {isError && (
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-5">
          <p className="text-sm font-semibold">Failed to load books.</p>
          <button type="button" onClick={() => void refetch()} className="mt-2 text-sm font-semibold text-[var(--color-primary)] underline">Retry</button>
        </div>
      )}

      {data && !isLoading && (
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4">
          {data.items.length === 0 ? (
            <p className="py-8 text-center text-sm text-[var(--color-text-secondary)]">No canonical books recorded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--color-border)] text-xs uppercase text-[var(--color-text-muted)]">
                    <th className="p-3">Title</th>
                    <th className="p-3">Author</th>
                    <th className="p-3">ISBN-13</th>
                    <th className="p-3">Listings</th>
                    <th className="p-3">Alerts</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((book) => (
                    <tr key={book.id} className="border-b border-[var(--color-border)] last:border-0">
                      <td className="p-3 font-medium text-[var(--color-text-primary)]">{book.title}</td>
                      <td className="p-3 text-[var(--color-text-secondary)]">{book.author ?? "—"}</td>
                      <td className="p-3 font-mono text-xs text-[var(--color-text-secondary)]">{book.isbn13 ?? "—"}</td>
                      <td className="p-3">{book.listingsCount}</td>
                      <td className="p-3">{book.alertsCount}</td>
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
      )}
    </section>
  );
}
