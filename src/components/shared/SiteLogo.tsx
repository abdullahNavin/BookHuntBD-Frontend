const SITE_LABELS: Record<string, string> = {
  bookshoper: "Bookshoper",
  dheebooks:  "Dhee Books",
  boibazar:   "Boibazar",
  harekrokom: "Harekrokom",
  eboighar:   "Eboighar",
  baatighar:  "Baatighar",
  rokomari:   "Rokomari",
  wafilife:   "Wafilife",
  prothoma:   "Prothoma",
};

const SITE_COLORS: Record<string, string> = {
  bookshoper: "#e11d48",
  dheebooks:  "#7c3aed",
  boibazar:   "#2563eb",
  harekrokom: "#d97706",
  eboighar:   "#059669",
  baatighar:  "#db2777",
  rokomari:   "#1d4ed8",
  wafilife:   "#ea580c",
  prothoma:   "#16a34a",
};

interface SiteLogoProps {
  site?: string | null;
}

export function getSiteLabel(site?: string | null): string {
  if (!site) return "Unknown";
  return SITE_LABELS[site.toLowerCase()] ?? site;
}

export function SiteLogo({ site }: SiteLogoProps) {
  const normalizedSite = site?.toLowerCase() ?? "unknown";
  const label = getSiteLabel(site);
  const brandColor = SITE_COLORS[normalizedSite] ?? "var(--color-primary)";
  const textColor = "var(--color-text-primary)";

  return (
    <span
      className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full"
      style={{
        backgroundColor: `color-mix(in srgb, ${brandColor} 13%, transparent)`,
        color: textColor,
        border: `1px solid color-mix(in srgb, ${brandColor} 27%, transparent)`,
      }}
    >
      {label}
    </span>
  );
}
