"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { usePromotions } from "@/hooks/usePromotions";
import { safeMediaOrLinkUrl } from "@/lib/safe-link";

const SEEN_STORAGE_PREFIX = "bookhunt:entry-modal-seen:";

function getModalSignature(title: string, description: string, imageUrl: string): string {
  return `${title}|${description}|${imageUrl}`.slice(0, 120);
}

export function EntryModal() {
  const pathname = usePathname();
  const { data } = usePromotions();
  const modal = data?.entryModal;
  const [open, setOpen] = useState(false);
  const [imageErrorUrl, setImageErrorUrl] = useState<string | null>(null);

  const isAdminRoute = pathname.startsWith("/admin");

  useEffect(() => {
    if (isAdminRoute) return;
    if (!modal || !modal.enabled || !modal.title) return;
    if (!modal.description && !modal.imageUrl) return;

    const storageKey = `${SEEN_STORAGE_PREFIX}${getModalSignature(modal.title, modal.description, modal.imageUrl)}`;
    try {
      if (window.sessionStorage.getItem(storageKey) === "1") {
        return;
      }
    } catch {
      return;
    }

    const timer = window.setTimeout(() => {
      try {
        window.sessionStorage.setItem(storageKey, "1");
      } catch {
        // Ignore storage write failures
      }
      setOpen(true);
    }, 350);

    return () => window.clearTimeout(timer);
  }, [isAdminRoute, modal]);

  if (isAdminRoute || !modal || !modal.enabled || !modal.title) return null;

  const ctaHref = modal.destinationUrl ? safeMediaOrLinkUrl(modal.destinationUrl) : undefined;
  const imageSrc = modal.imageUrl ? safeMediaOrLinkUrl(modal.imageUrl) : undefined;
  const isInternalCta = Boolean(ctaHref?.startsWith("/"));

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-md">
        <DialogHeader className="pr-8">
          <DialogTitle>{modal.title}</DialogTitle>
          {modal.description && <DialogDescription>{modal.description}</DialogDescription>}
        </DialogHeader>
        {imageSrc && imageErrorUrl !== imageSrc && (
          <div className="mt-2 overflow-hidden rounded-xl border border-[var(--color-border)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageSrc}
              alt={modal.title}
              onError={() => setImageErrorUrl(imageSrc)}
              className="max-h-56 w-full object-cover"
            />
          </div>
        )}
        <div className="mt-4 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="min-h-11 rounded-xl border border-[var(--color-border)] px-4 text-sm font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-muted)]"
          >
            Dismiss
          </button>
          {ctaHref && (
            isInternalCta ? (
              <Link
                href={ctaHref}
                onClick={() => setOpen(false)}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[var(--color-primary)] px-4 text-sm font-semibold text-[var(--color-on-primary)] hover:bg-[var(--color-primary-hover)]"
              >
                {modal.ctaLabel || "View details"}
              </Link>
            ) : (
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
            )
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
