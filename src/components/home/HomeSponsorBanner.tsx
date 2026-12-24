"use client";

import { usePromotions } from "@/hooks/usePromotions";
import { SponsorBanner } from "@/components/shared/SponsorBanner";

export function HomeSponsorBanner() {
  const { data } = usePromotions();
  if (!data?.homeSponsorBanner) return null;

  return (
    <div className="mx-auto mt-10 max-w-5xl sm:mt-14">
      <SponsorBanner banner={data.homeSponsorBanner} />
    </div>
  );
}
