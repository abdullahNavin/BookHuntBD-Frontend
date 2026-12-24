"use client";

import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import { AlertCard } from "@/components/alerts/AlertCard";
import { SkeletonCard } from "@/components/shared/SkeletonCard";
import { ErrorMessage } from "@/components/shared/ErrorMessage";
import { EmptyState } from "@/components/shared/EmptyState";
import { useAlerts } from "@/hooks/useAlerts";
import { getUserFacingError } from "@/lib/error-message";
import { useEmailPreferences } from "@/hooks/useEmailPreferences";
import { Bell, BellOff } from "lucide-react";

function AlertsEmpty() {
  return (
    <EmptyState
      icon={BellOff}
      title="No active price alerts"
      description="Set a price alert on any book to get notified when its price drops below your target."
      actionHref="/"
      actionLabel="Find books"
    />
  );
}

export default function AlertsPage() {
  const { data: alerts, isLoading, error, refetch } = useAlerts();
  const {
    data: emailPreferences,
    error: emailPreferencesError,
    isLoading: isEmailPreferencesLoading,
    refetch: refetchEmailPreferences,
    updatePaused,
    isUpdating,
  } = useEmailPreferences();

  return (
    <ProtectedRoute>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex items-center gap-3 mb-8">
          <Bell className="w-8 h-8" aria-hidden="true" style={{ color: "var(--color-warning)" }} fill="currentColor" />
          <div>
            <h1 className="text-2xl font-bold" style={{ color: "var(--color-text-primary)" }}>Price Alerts</h1>
            <p className="text-sm mt-1" style={{ color: "var(--color-text-secondary)" }}>
              Manage book-level price drop notifications across all enabled bookshops. Alerts expire automatically after 2 years.
            </p>
          </div>
        </div>

        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4" style={{ backgroundColor: "var(--color-bg-card)", borderColor: "var(--color-border)" }}>
          <div>
            <p className="text-sm font-semibold" style={{ color: "var(--color-text-primary)" }}>Email notifications</p>
            <p className="mt-1 text-xs" style={{ color: "var(--color-text-secondary)" }}>
              {isEmailPreferencesLoading
                ? "Loading your email preference…"
                : !emailPreferences
                  ? "Your email preference is unavailable. Retry to load it before changing notifications."
                  : emailPreferences.emailAlertsPaused
                ? "Price checks continue, but email alerts are paused."
                : "Pause emails without deleting your price alerts."}
            </p>
            {emailPreferencesError && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border px-3 py-2" role="alert" style={{ borderColor: "var(--color-danger)", color: "var(--color-danger)" }}>
                <span className="text-xs">
                  {emailPreferences
                    ? "We couldn’t refresh this preference. The last loaded setting is shown."
                    : "We couldn’t load your email preference."}
                </span>
                <button
                  type="button"
                  onClick={() => void refetchEmailPreferences()}
                  className="inline-flex min-h-11 items-center rounded-lg px-3 text-xs font-semibold underline underline-offset-2"
                >
                  Retry
                </button>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => updatePaused(!emailPreferences?.emailAlertsPaused)}
            disabled={!emailPreferences || isEmailPreferencesLoading || isUpdating}
            className="min-h-11 rounded-lg border px-4 py-2 text-sm font-semibold disabled:opacity-50"
            style={{ borderColor: "var(--color-border)", color: "var(--color-primary)" }}
          >
            {isEmailPreferencesLoading
              ? "Loading…"
              : !emailPreferences
                ? "Unavailable"
                : emailPreferences.emailAlertsPaused
                  ? "Resume emails"
                  : "Pause emails"}
          </button>
        </div>

        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        )}

        {error && !isLoading && (
          <ErrorMessage 
            message={getUserFacingError(error, "We couldn’t load your price alerts.")}
            onRetry={() => refetch()} 
          />
        )}

        {alerts && alerts.length === 0 && !isLoading && (
          <AlertsEmpty />
        )}

        {alerts && alerts.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {alerts.map((alert) => (
              <AlertCard key={alert.id} alert={alert} />
            ))}
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}
