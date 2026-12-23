"use client";

import { Wrench } from "lucide-react";
import { useApiCapabilities } from "@/hooks/useApiCapabilities";

export function MaintenanceNotice() {
  const { data } = useApiCapabilities();
  if (!data?.maintenance?.enabled) return null;

  return (
    <div role="status" aria-live="polite" className="flex items-start justify-center gap-2 bg-[var(--color-warning)] px-4 py-2.5 text-center text-sm font-medium text-[var(--color-on-primary)]">
      <Wrench className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{data.maintenance.message}</span>
    </div>
  );
}
