"use client";

import { SiteLogo } from "@/components/shared/SiteLogo";
import { useApiCapabilities } from "@/hooks/useApiCapabilities";

export function SupportedStores() {
  const { data, isLoading, isError } = useApiCapabilities();
  const enabledStores = data?.stores?.filter((store) => store.enabled) ?? [];

  if (isLoading) {
    return <p className="text-sm text-[var(--color-text-secondary)]" role="status" aria-live="polite">Checking current bookshop availability…</p>;
  }

  if (isError || !data?.stores) {
    return <p className="text-sm leading-6 text-[var(--color-text-secondary)]">Bookshop availability is checked when you search, so results always reflect the current service status.</p>;
  }

  return (
    <div>
      <p className="mb-2 text-xs font-medium text-[var(--color-text-secondary)]" role="status" aria-live="polite">
        {enabledStores.length === 0 ? "No bookshops are included in search right now." : `${enabledStores.length} bookshops currently included in search`}
      </p>
      {enabledStores.length > 0 && <div className="flex flex-wrap gap-2">{enabledStores.map((store) => <SiteLogo key={store.site} site={store.site} />)}</div>}
    </div>
  );
}
