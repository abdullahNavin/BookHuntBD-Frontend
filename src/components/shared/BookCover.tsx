"use client";

import Image from "next/image";
import { useState } from "react";
import { BookOpen } from "lucide-react";
import { resolveBookImageUrl } from "@/lib/image-url";
import { getContentLanguage } from "@/lib/content-language";

interface BookCoverProps {
  image?: string | null;
  site?: string | null;
  title: string;
  className: string;
  sizes: string;
}

export function BookCover({ image, site, title, className, sizes }: BookCoverProps) {
  const imageUrl = resolveBookImageUrl(image, site);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const showImage = Boolean(imageUrl && imageUrl !== failedUrl);

  return (
    <div className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[var(--color-bg-muted)] ${className}`}>
      {showImage && imageUrl ? (
        <Image
          key={imageUrl}
          src={imageUrl}
          alt={`Cover of ${title}`}
          lang={getContentLanguage(title)}
          fill
          sizes={sizes}
          className="object-contain p-3"
          onError={() => setFailedUrl(imageUrl)}
        />
      ) : (
        <div lang={getContentLanguage(title)} className="flex flex-col items-center gap-2 px-3 text-center text-[var(--color-text-secondary)]" role="img" aria-label={`Cover unavailable for ${title}`}>
          <BookOpen className="h-8 w-8" aria-hidden="true" />
          <span className="text-xs">Cover unavailable</span>
        </div>
      )}
    </div>
  );
}
