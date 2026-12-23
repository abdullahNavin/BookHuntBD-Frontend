const SITE_IMAGE_DOMAINS: Record<string, string> = {
  bookshoper: "bookshoper.com",
  dheebooks: "dheebooks.com",
  boibazar: "boibazar.com",
  harekrokom: "harekrokom.com",
  eboighar: "eboighar.com",
  baatighar: "baatighar.com",
  rokomari: "rokomari.com",
  wafilife: "wafilife.com",
  prothoma: "prothoma.com",
};

export function resolveBookImageUrl(value: string | null | undefined, site?: string | null): string | undefined {
  const candidate = value?.trim();
  if (!candidate) return undefined;

  const siteDomain = site ? SITE_IMAGE_DOMAINS[site.toLowerCase()] : undefined;
  if (!siteDomain) return undefined;

  try {
    const url = candidate.startsWith("//")
      ? new URL(`https:${candidate}`)
      : new URL(candidate, `https://${siteDomain}/`);
    if (url.protocol !== "http:" && url.protocol !== "https:") return undefined;
    if (url.username || url.password) return undefined;
    const hostname = url.hostname.toLowerCase().replace(/\.$/, "");
    if (hostname !== siteDomain && !hostname.endsWith(`.${siteDomain}`)) return undefined;
    return url.toString();
  } catch {
    return undefined;
  }
}

