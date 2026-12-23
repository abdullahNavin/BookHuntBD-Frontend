"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/axios";

export interface ApiCapabilities {
  stableListingIds: boolean;
  clickOuts: boolean;
  serverFilters: string[];
  autocomplete?: boolean;
  priceHistory?: boolean;
  priceDrops?: boolean;
  popularSearches?: boolean;
  newsletter?: boolean;
}

export interface ApiStoreStatus {
  site: string;
  enabled: boolean;
}

interface ApiMetadata {
  apiVersion: string;
  capabilities: ApiCapabilities;
  stores?: ApiStoreStatus[];
  maintenance?: { enabled: boolean; message: string };
}

export function useApiCapabilities() {
  return useQuery({
    queryKey: ["api-meta"],
    queryFn: () => api.get<ApiMetadata>("/api/meta").then((response) => response.data),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
}
