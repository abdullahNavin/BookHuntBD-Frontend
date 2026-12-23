export function safeReturnTo(value: string | null | undefined): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/";

  try {
    const destination = new URL(value, "https://bookhunt.local");
    if (destination.origin !== "https://bookhunt.local" || destination.pathname.startsWith("/auth")) {
      return "/";
    }
    return `${destination.pathname}${destination.search}${destination.hash}`;
  } catch {
    return "/";
  }
}

