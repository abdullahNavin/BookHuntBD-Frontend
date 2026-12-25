"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/axios";

export interface SponsorBannerData {
  enabled: boolean;
  title: string;
  imageUrl: string;
  destinationUrl: string;
  altText: string;
}

export interface HomePromoPlacementData {
  enabled: boolean;
  badgeLabel: string;
  title: string;
  description: string;
  ctaLabel: string;
  imageUrl: string;
  destinationUrl: string;
}

export interface EntryModalData {
  enabled: boolean;
  title: string;
  description: string;
  imageUrl: string;
  ctaLabel: string;
  destinationUrl: string;
}

export interface PublicPromotionsResponse {
  homeSponsorBanner: SponsorBannerData | null;
  searchSponsorBanner: SponsorBannerData | null;
  homePromoPlacement: HomePromoPlacementData | null;
  entryModal: EntryModalData | null;
}

export function usePromotions() {
  return useQuery<PublicPromotionsResponse>({
    queryKey: ["public-promotions"],
    queryFn: () => api.get<PublicPromotionsResponse>("/api/meta/promotions").then((r) => r.data),
    staleTime: 0,
    refetchOnWindowFocus: true,
    retry: false,
  });
}
