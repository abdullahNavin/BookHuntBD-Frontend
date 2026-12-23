import { api } from "@/lib/axios";

export function getClickOutUrl(listingId: string, destination: string): string {
  return api.getUri({
    url: `/api/out/${encodeURIComponent(listingId)}`,
    params: { destination },
  });
}
