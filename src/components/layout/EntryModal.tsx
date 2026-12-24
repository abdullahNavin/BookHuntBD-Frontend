"use client";

import { useEffect, useState } from "react";
import { ExternalLink } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { usePromotions } from "@/hooks/usePromotions";
import { safeExternalUrl } from "@/lib/safe-link";

const SEEN_STORAGE_KEY = "bookhunt:entry-modal-seen-at";
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

export function EntryModal() {
  const { data } = usePromotions();
  const modal = data?.entryModal;
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!modal || !modal.enabled || !modal.title) return;
    if (!modal.description && !modal.imageUrl) return;

    try {
      const lastSeen = window.localStorage.getItem(SEEN_STORAGE_KEY);
      if (lastSeen && Date.now() - Number(lastSeen) < ONE_DAY_MS) {
        return;
      }
      window.localStorage.setItem(SEEN_STORAGE_KEY, String(Date.now()));
    } catch {
      // If storage is unavailable, avoid showing repeatedly on every render
      return;
    }

    const timer = window.setTimeout(() => setOpen(true), 400);
    return () => window.clearTimeout(timer);
  }, [modal]);

  if (!modal || !modal.enabled || !modal.title) return null;

  const ctaHref = modal.destinationUrl ? safeExternalUrl(modal.destinationUrl) : null;
  const imageSrc = modal.imageUrl ? safeExternalUrl(modal.imageUrl) : null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{modal.title}</DialogTitle>
          {modal.description && <DialogDescription>{modal.description}</DialogDescription>}
        </DialogHeader>
        {imageSrc && (
          <div className="mt-3 overflow-hidden rounded-xl border border-[var(--color-border)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imageSrc} alt={modal.title} className="max-h-56 w-full object-cover" />
          </div>
        )}
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="min-h-11 rounded-xl border border-[var(--color-border)] px-4 text-sm font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-muted)]"
          >
            Dismiss
          </button>
          {ctaHref && (
            <a
              href={ctaHref}
              target="_blank"
              rel="noopener noreferrer sponsored"
              onClick={() => setOpen(false)}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[var(--color-primary)] px-4 text-sm font-semibold text-[var(--color-on-primary)] hover:bg-[var(--color-primary-hover)]"
            >
              {modal.ctaLabel || "View details"}
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
