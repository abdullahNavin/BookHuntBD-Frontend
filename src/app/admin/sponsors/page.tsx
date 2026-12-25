"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { api } from "@/lib/axios";
import { queryClient } from "@/lib/queryClient";
import { SponsorBanner } from "@/components/shared/SponsorBanner";

type SponsorBannerConfig = {
  enabled: boolean;
  title: string;
  imageUrl: string;
  destinationUrl: string;
  altText: string;
};

type HomePromoPlacementConfig = {
  enabled: boolean;
  badgeLabel: string;
  title: string;
  description: string;
  ctaLabel: string;
  imageUrl: string;
  destinationUrl: string;
};

type PromotionsState = {
  home_sponsor_banner: SponsorBannerConfig;
  search_sponsor_banner: SponsorBannerConfig;
  home_promo_placement: HomePromoPlacementConfig;
};

export default function AdminSponsorsPage() {
  const [formState, setFormState] = useState<PromotionsState | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<PromotionsState>("/api/admin/promotions")
      .then((res) => setFormState(res.data))
      .catch(() => toast.error("Failed to load sponsor settings"))
      .finally(() => setLoading(false));
  }, []);

  const saveKey = async (key: keyof PromotionsState, payload: PromotionsState[keyof PromotionsState]) => {
    setSavingKey(key);
    try {
      const res = await api.put(`/api/admin/promotions/${key}`, payload);
      setFormState((prev) => (prev ? { ...prev, [key]: res.data } : prev));
      await queryClient.invalidateQueries({ queryKey: ["public-promotions"] });
      toast.success("Saved placement settings");
    } catch (err) {
      const msg = axios.isAxiosError(err) ? err.response?.data?.error : null;
      toast.error(msg || "Could not save placement. Check that URLs start with https://, http://, or /.");
    } finally {
      setSavingKey(null);
    }
  };

  if (loading) {
    return <p className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-5 text-sm">Loading sponsor settings…</p>;
  }

  if (!formState) return null;

  return (
    <section className="space-y-6" aria-labelledby="admin-sponsors-title">
      <div>
        <h1 id="admin-sponsors-title" className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)]">
          Sponsor & Banner Management
        </h1>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          Manage home-page and search-page sponsor banners separately from organic search results. URLs may be full `https://` links or relative `/...` paths.
        </p>
      </div>

      <div className="grid gap-6">
        {(["home_sponsor_banner", "search_sponsor_banner"] as const).map((key) => {
          const banner = formState[key];
          return (
            <div key={key} className="space-y-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold">
                    {key === "home_sponsor_banner" ? "Home page sponsor banner" : "Search page bottom sponsor banner"}
                  </h2>
                  <p className="text-xs text-[var(--color-text-secondary)]">
                    Both Image URL and Destination URL are required when enabled.
                  </p>
                </div>
                <label className="flex min-h-10 cursor-pointer items-center gap-2 text-sm font-semibold">
                  <input
                    type="checkbox"
                    checked={banner.enabled}
                    onChange={(e) => setFormState({ ...formState, [key]: { ...banner, enabled: e.target.checked } })}
                    className="h-4 w-4 accent-[var(--color-primary)]"
                  />
                  Enabled
                </label>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="space-y-1 text-xs font-medium text-[var(--color-text-secondary)]">
                  Image URL
                  <input
                    type="text"
                    placeholder="https://... or /images/banner.png"
                    value={banner.imageUrl}
                    onChange={(e) => setFormState({ ...formState, [key]: { ...banner, imageUrl: e.target.value } })}
                    className="min-h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-muted)] px-3 text-sm text-[var(--color-text-primary)]"
                  />
                </label>
                <label className="space-y-1 text-xs font-medium text-[var(--color-text-secondary)]">
                  Destination URL
                  <input
                    type="text"
                    placeholder="https://... or /search?query=..."
                    value={banner.destinationUrl}
                    onChange={(e) => setFormState({ ...formState, [key]: { ...banner, destinationUrl: e.target.value } })}
                    className="min-h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-muted)] px-3 text-sm text-[var(--color-text-primary)]"
                  />
                </label>
                <label className="space-y-1 text-xs font-medium text-[var(--color-text-secondary)]">
                  Optional title
                  <input
                    type="text"
                    placeholder="e.g. Dhaka Book Fair 2026"
                    value={banner.title}
                    onChange={(e) => setFormState({ ...formState, [key]: { ...banner, title: e.target.value } })}
                    className="min-h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-muted)] px-3 text-sm text-[var(--color-text-primary)]"
                  />
                </label>
                <label className="space-y-1 text-xs font-medium text-[var(--color-text-secondary)]">
                  Alt text
                  <input
                    type="text"
                    placeholder="Accessible description"
                    value={banner.altText}
                    onChange={(e) => setFormState({ ...formState, [key]: { ...banner, altText: e.target.value } })}
                    className="min-h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-muted)] px-3 text-sm text-[var(--color-text-primary)]"
                  />
                </label>
              </div>

              {banner.imageUrl && banner.destinationUrl && (
                <div className="space-y-1.5 pt-2">
                  <p className="text-xs font-semibold text-[var(--color-text-muted)]">Live preview</p>
                  <SponsorBanner banner={{ ...banner, enabled: true }} />
                </div>
              )}

              <button
                type="button"
                disabled={savingKey === key}
                onClick={() => void saveKey(key, banner)}
                className="min-h-11 rounded-xl bg-[var(--color-primary)] px-5 text-sm font-semibold text-[var(--color-on-primary)] disabled:opacity-50"
              >
                {savingKey === key ? "Saving…" : "Save banner"}
              </button>
            </div>
          );
        })}

        <div className="space-y-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold">Home promotional placement</h2>
              <p className="text-xs text-[var(--color-text-secondary)]">
                Separate labeled promotional card on the home page.
              </p>
            </div>
            <label className="flex min-h-10 cursor-pointer items-center gap-2 text-sm font-semibold">
              <input
                type="checkbox"
                checked={formState.home_promo_placement.enabled}
                onChange={(e) =>
                  setFormState({
                    ...formState,
                    home_promo_placement: { ...formState.home_promo_placement, enabled: e.target.checked },
                  })
                }
                className="h-4 w-4 accent-[var(--color-primary)]"
              />
              Enabled
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1 text-xs font-medium text-[var(--color-text-secondary)]">
              Title
              <input
                type="text"
                value={formState.home_promo_placement.title}
                onChange={(e) =>
                  setFormState({
                    ...formState,
                    home_promo_placement: { ...formState.home_promo_placement, title: e.target.value },
                  })
                }
                className="min-h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-muted)] px-3 text-sm text-[var(--color-text-primary)]"
              />
            </label>
            <label className="space-y-1 text-xs font-medium text-[var(--color-text-secondary)]">
              Badge label
              <input
                type="text"
                value={formState.home_promo_placement.badgeLabel}
                onChange={(e) =>
                  setFormState({
                    ...formState,
                    home_promo_placement: { ...formState.home_promo_placement, badgeLabel: e.target.value },
                  })
                }
                className="min-h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-muted)] px-3 text-sm text-[var(--color-text-primary)]"
              />
            </label>
            <label className="space-y-1 text-xs font-medium text-[var(--color-text-secondary)]">
              Destination URL
              <input
                type="text"
                value={formState.home_promo_placement.destinationUrl}
                onChange={(e) =>
                  setFormState({
                    ...formState,
                    home_promo_placement: { ...formState.home_promo_placement, destinationUrl: e.target.value },
                  })
                }
                className="min-h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-muted)] px-3 text-sm text-[var(--color-text-primary)]"
              />
            </label>
            <label className="space-y-1 text-xs font-medium text-[var(--color-text-secondary)]">
              CTA label
              <input
                type="text"
                value={formState.home_promo_placement.ctaLabel}
                onChange={(e) =>
                  setFormState({
                    ...formState,
                    home_promo_placement: { ...formState.home_promo_placement, ctaLabel: e.target.value },
                  })
                }
                className="min-h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-muted)] px-3 text-sm text-[var(--color-text-primary)]"
              />
            </label>
          </div>

          <label className="block space-y-1 text-xs font-medium text-[var(--color-text-secondary)]">
            Description
            <textarea
              rows={2}
              value={formState.home_promo_placement.description}
              onChange={(e) =>
                setFormState({
                  ...formState,
                  home_promo_placement: { ...formState.home_promo_placement, description: e.target.value },
                })
              }
              className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-muted)] p-3 text-sm text-[var(--color-text-primary)]"
            />
          </label>

          <button
            type="button"
            disabled={savingKey === "home_promo_placement"}
            onClick={() => void saveKey("home_promo_placement", formState.home_promo_placement)}
            className="min-h-11 rounded-xl bg-[var(--color-primary)] px-5 text-sm font-semibold text-[var(--color-on-primary)] disabled:opacity-50"
          >
            {savingKey === "home_promo_placement" ? "Saving…" : "Save promotion"}
          </button>
        </div>
      </div>
    </section>
  );
}
