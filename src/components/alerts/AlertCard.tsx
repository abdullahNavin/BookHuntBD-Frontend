"use client";

import { useState } from "react";
import { useDeleteAlert, useUpdateAlert } from "@/hooks/useAlerts";
import type { PriceAlert } from "@/types/alert";
import { SiteLogo } from "@/components/shared/SiteLogo";
import { safeExternalUrl } from "@/lib/safe-link";
import { useApiCapabilities } from "@/hooks/useApiCapabilities";
import { getClickOutUrl } from "@/lib/clickout";
import { formatCheckedAt, formatTaka } from "@/lib/format";
import { getContentLanguage } from "@/lib/content-language";
import { Trash2, BellRing, ExternalLink, Loader2, Pause, Play, Check, PencilLine } from "lucide-react";

interface AlertCardProps {
  alert: PriceAlert;
}

export function AlertCard({ alert }: AlertCardProps) {
  const { mutate: remove, isPending: isDeleting } = useDeleteAlert();
  const { mutate: update, isPending: isUpdating } = useUpdateAlert();
  const { data: apiMetadata } = useApiCapabilities();
  const [targetPriceDraft, setTargetPriceDraft] = useState<{ sourcePrice: number; value: string } | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const targetPrice = targetPriceDraft?.sourcePrice === alert.targetPrice
    ? targetPriceDraft.value
    : String(alert.targetPrice);
  const wasTriggered = Boolean(alert.notifiedAt);
  const isActive = alert.isActive && !wasTriggered;
  const status = wasTriggered ? "Price reached" : alert.isActive ? "Active" : "Paused";
  const statusColor = wasTriggered ? "var(--color-primary)" : isActive ? "var(--color-primary)" : "var(--color-text-secondary)";
  const notificationLabel = alert.notificationStatus === "PENDING" || alert.notificationStatus === "RETRYING"
    ? "Email pending"
    : alert.notificationStatus === "SENT"
      ? "Email sent"
      : alert.notificationStatus === "FAILED"
        ? "Email failed"
        : alert.notificationStatus === "NEEDS_REVIEW"
          ? "Needs review"
          : alert.notificationStatus === "SUPPRESSED"
            ? "Email paused"
          : null;
  const hasCheckIssue = ["FAILED", "NO_MATCH", "UNAVAILABLE"].includes(alert.checkStatus ?? "");
  const directStoreUrl = alert.link ? safeExternalUrl(alert.link) : null;
  const storeUrl = apiMetadata?.capabilities.clickOuts && alert.listingId && directStoreUrl
    ? getClickOutUrl(alert.listingId, directStoreUrl)
    : directStoreUrl;

  const saveTarget = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = Number(targetPrice);
    if (!Number.isFinite(parsed) || parsed <= 0) return;

    update({ id: alert.id, data: { targetPrice: parsed, isActive: true } }, {
      onSuccess: () => {
        setTargetPriceDraft(null);
        setIsEditing(false);
      },
    });
  };

  const cancelTargetEdit = () => {
    setTargetPriceDraft(null);
    setIsEditing(false);
  };

  return (
    <article className="relative flex flex-col gap-5 overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-5 shadow-[0_14px_40px_-32px_rgba(32,42,36,0.4)] sm:p-6">
      <div className="pointer-events-none absolute -right-5 -top-6 opacity-[0.045]" aria-hidden="true">
        <BellRing className="h-36 w-36 text-[var(--color-primary)]" />
      </div>

      <div className="relative z-10 flex items-start justify-between gap-4">
        <div className="min-w-0 space-y-2">
          <h2 lang={getContentLanguage(alert.title)} className="line-clamp-2 break-words text-base font-semibold leading-snug tracking-[-0.02em] text-[var(--color-text-primary)] sm:text-lg">{alert.title}</h2>
          <div className="flex flex-wrap items-center gap-2">
            {alert.site ? (
              <SiteLogo site={alert.site} />
            ) : (
              <span className="inline-flex items-center rounded-full border border-[var(--color-border)] bg-[var(--color-bg-muted)] px-2.5 py-1 text-[0.68rem] font-semibold text-[var(--color-text-secondary)]">
                All enabled bookshops
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.68rem] font-semibold" style={{ color: statusColor, backgroundColor: `${statusColor}14` }}>
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: statusColor }} />
              {status}
            </span>
            {wasTriggered && notificationLabel && (
              <span className="inline-flex items-center rounded-full bg-[var(--color-warning-soft)] px-2.5 py-1 text-[0.68rem] font-semibold text-[var(--color-warning)]">
                {notificationLabel}
              </span>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={() => remove(alert.id)}
          disabled={isDeleting || isUpdating || isEditing}
          aria-label={`Delete alert for ${alert.title}`}
          className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] text-[var(--color-danger)] transition hover:bg-[var(--color-danger-soft)] disabled:opacity-50"
        >
          {isDeleting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Trash2 className="h-4 w-4" aria-hidden="true" />}
        </button>
      </div>

      <div className="relative z-10 flex flex-wrap items-end justify-between gap-4 border-t border-[var(--color-border)] pt-4">
        <form onSubmit={saveTarget} className="min-w-[170px] flex-1">
          <label htmlFor={`target-${alert.id}`} className="mb-1.5 block text-[0.68rem] font-semibold uppercase tracking-[0.13em] text-[var(--color-text-secondary)]">Price target</label>
          <div className="flex items-center gap-2">
            <div className="flex min-w-0 items-center rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] px-3 focus-within:border-[var(--color-primary)] focus-within:ring-2 focus-within:ring-[var(--color-primary-soft)]">
              <span className="mr-2 text-sm font-semibold text-[var(--color-text-secondary)]">৳</span>
              <input
                id={`target-${alert.id}`}
                type="number"
                inputMode="decimal"
                min="1"
                step="1"
                value={targetPrice}
                onChange={(event) => setTargetPriceDraft({ sourcePrice: alert.targetPrice, value: event.target.value })}
                aria-label={`Target price for ${alert.title}`}
                readOnly={!isEditing}
                className="w-28 bg-transparent py-3 text-sm font-semibold text-[var(--color-text-primary)] outline-none read-only:cursor-default"
                disabled={isUpdating || isDeleting}
              />
            </div>
            {isEditing ? (
              <>
                <button type="submit" disabled={isUpdating || !targetPrice || Number(targetPrice) <= 0} className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[var(--color-primary)] px-3 text-xs font-semibold text-[var(--color-on-primary)] transition hover:bg-[var(--color-primary-hover)] disabled:opacity-50">
                  {isUpdating ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                  Save
                </button>
                <button type="button" onClick={cancelTargetEdit} disabled={isUpdating || isDeleting} className="inline-flex min-h-11 items-center rounded-xl px-2.5 text-xs font-semibold text-[var(--color-text-secondary)] transition hover:bg-[var(--color-bg-muted)] disabled:opacity-50">
                  Cancel
                </button>
              </>
            ) : (
              <button type="button" onClick={() => setIsEditing(true)} className="inline-flex min-h-11 items-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold text-[var(--color-primary)] transition hover:bg-[var(--color-primary-soft)]">
                <PencilLine className="h-3.5 w-3.5" aria-hidden="true" />Edit
              </button>
            )}
          </div>
          <p className="mt-1.5 text-[0.68rem] text-[var(--color-text-secondary)]">
            {isActive
              ? "We’ll email you when any enabled bookshop lists this book at or below your target."
              : wasTriggered
                ? "This alert stopped after reaching your target."
                : "Resume this alert to receive a price notification."}
          </p>
          <div className="mt-2 space-y-1 text-xs text-[var(--color-text-secondary)]" aria-live="polite">
            {alert.lastKnownPrice != null && (
              <p>Last observed price: {formatTaka(Number(alert.lastKnownPrice))}</p>
            )}
            {alert.lastCheckedAt && <p>Last checked {formatCheckedAt(alert.lastCheckedAt)}</p>}
            {alert.checkStatus === "OUT_OF_STOCK" && (
              <p>This listing was out of stock at the last check. We’ll keep monitoring its price.</p>
            )}
            {hasCheckIssue && (
              <p className="text-[var(--color-danger)]">{alert.lastError ?? "We could not confirm this listing on the latest check."}</p>
            )}
            {wasTriggered && alert.notificationStatus === "NEEDS_REVIEW" && (
              <p className="text-[var(--color-warning)]">Automatic delivery retries stopped. Support needs to review this notification.</p>
            )}
          </div>
        </form>

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:justify-end">
          <button
            type="button"
            onClick={() => update({ id: alert.id, data: { isActive: !isActive } })}
            disabled={isUpdating || isDeleting || isEditing}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] px-3 text-xs font-semibold text-[var(--color-text-secondary)] transition hover:bg-[var(--color-bg-muted)] disabled:opacity-50"
          >
            {isUpdating ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : isActive ? <Pause className="h-3.5 w-3.5" aria-hidden="true" /> : <Play className="h-3.5 w-3.5" aria-hidden="true" />}
            {isActive ? "Pause" : wasTriggered ? "Track again" : "Resume"}
          </button>
          {storeUrl ? (
            <a href={storeUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[var(--color-primary)] px-3.5 text-xs font-semibold text-[var(--color-on-primary)] transition hover:bg-[var(--color-primary-hover)]">
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />Visit store
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          ) : (
            <span className="inline-flex h-10 items-center rounded-xl border border-[var(--color-border)] px-3 text-xs text-[var(--color-text-secondary)]">Link unavailable</span>
          )}
        </div>
      </div>
    </article>
  );
}
