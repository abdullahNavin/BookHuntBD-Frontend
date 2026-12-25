"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { ExternalLink } from "lucide-react";
import { api } from "@/lib/axios";
import { queryClient } from "@/lib/queryClient";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { safeMediaOrLinkUrl } from "@/lib/safe-link";

type EntryModalConfig = {
  enabled: boolean;
  title: string;
  description: string;
  imageUrl: string;
  ctaLabel: string;
  destinationUrl: string;
};

export default function AdminModalPage() {
  const [modal, setModal] = useState<EntryModalConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    api
      .get<{ entry_modal: EntryModalConfig }>("/api/admin/promotions")
      .then((res) => setModal(res.data.entry_modal))
      .catch(() => toast.error("Failed to load promotional modal settings"))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    if (!modal) return;
    setSaving(true);
    try {
      const res = await api.put<EntryModalConfig>("/api/admin/promotions/entry_modal", modal);
      setModal(res.data);
      await queryClient.invalidateQueries({ queryKey: ["public-promotions"] });
      toast.success("Promotional modal settings saved");
    } catch (err) {
      const msg = axios.isAxiosError(err) ? err.response?.data?.error : null;
      toast.error(msg || "Could not save modal settings.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-5 text-sm">Loading modal settings…</p>;
  }

  if (!modal) return null;

  const previewImage = safeMediaOrLinkUrl(modal.imageUrl);
  const previewCta = safeMediaOrLinkUrl(modal.destinationUrl);

  return (
    <section className="space-y-6" aria-labelledby="admin-modal-title">
      <div>
        <h1 id="admin-modal-title" className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)]">
          Promotional Modal Management
        </h1>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          Shown once per visitor session when enabled and properly configured. Never shown on admin pages.
        </p>
      </div>

      <div className="space-y-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold text-[var(--color-text-primary)]">Visitor entry modal configuration</p>
          <label className="flex min-h-10 cursor-pointer items-center gap-2 text-sm font-semibold">
            <input
              type="checkbox"
              checked={modal.enabled}
              onChange={(e) => setModal({ ...modal, enabled: e.target.checked })}
              className="h-4 w-4 accent-[var(--color-primary)]"
            />
            Enabled
          </label>
        </div>

        <label className="block space-y-1 text-xs font-medium text-[var(--color-text-secondary)]">
          Title (required when enabled)
          <input
            type="text"
            placeholder="e.g. Ekushey Book Fair Highlights"
            value={modal.title}
            onChange={(e) => setModal({ ...modal, title: e.target.value })}
            className="min-h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-muted)] px-3 text-sm text-[var(--color-text-primary)]"
          />
        </label>

        <label className="block space-y-1 text-xs font-medium text-[var(--color-text-secondary)]">
          Description
          <textarea
            rows={3}
            placeholder="Short message shown inside the modal"
            value={modal.description}
            onChange={(e) => setModal({ ...modal, description: e.target.value })}
            className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-muted)] p-3 text-sm text-[var(--color-text-primary)]"
          />
        </label>

        <div className="grid gap-3 sm:grid-cols-3">
          <label className="space-y-1 text-xs font-medium text-[var(--color-text-secondary)]">
            Image URL (optional)
            <input
              type="text"
              placeholder="https://... or /images/..."
              value={modal.imageUrl}
              onChange={(e) => setModal({ ...modal, imageUrl: e.target.value })}
              className="min-h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-muted)] px-3 text-sm text-[var(--color-text-primary)]"
            />
          </label>
          <label className="space-y-1 text-xs font-medium text-[var(--color-text-secondary)]">
            CTA label (optional)
            <input
              type="text"
              placeholder="e.g. Explore offers"
              value={modal.ctaLabel}
              onChange={(e) => setModal({ ...modal, ctaLabel: e.target.value })}
              className="min-h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-muted)] px-3 text-sm text-[var(--color-text-primary)]"
            />
          </label>
          <label className="space-y-1 text-xs font-medium text-[var(--color-text-secondary)]">
            CTA destination URL (optional)
            <input
              type="text"
              placeholder="https://... or /search?query=..."
              value={modal.destinationUrl}
              onChange={(e) => setModal({ ...modal, destinationUrl: e.target.value })}
              className="min-h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-muted)] px-3 text-sm text-[var(--color-text-primary)]"
            />
          </label>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSave()}
            className="min-h-11 rounded-xl bg-[var(--color-primary)] px-5 text-sm font-semibold text-[var(--color-on-primary)] disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save modal settings"}
          </button>
          <button
            type="button"
            disabled={!modal.title}
            onClick={() => setPreviewOpen(true)}
            className="min-h-11 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] px-4 text-sm font-semibold text-[var(--color-text-primary)] disabled:opacity-50"
          >
            Preview modal
          </button>
        </div>
      </div>

      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader className="pr-8">
            <DialogTitle>{modal.title || "Untitled modal"}</DialogTitle>
            {modal.description && <DialogDescription>{modal.description}</DialogDescription>}
          </DialogHeader>
          {previewImage && (
            <div className="mt-2 overflow-hidden rounded-xl border border-[var(--color-border)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={previewImage} alt={modal.title} className="max-h-56 w-full object-cover" />
            </div>
          )}
          <div className="mt-4 flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={() => setPreviewOpen(false)}
              className="min-h-11 rounded-xl border border-[var(--color-border)] px-4 text-sm font-medium text-[var(--color-text-secondary)]"
            >
              Dismiss
            </button>
            {previewCta && (
              <span className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[var(--color-primary)] px-4 text-sm font-semibold text-[var(--color-on-primary)]">
                {modal.ctaLabel || "View details"}
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </span>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
