"use client";

import { BookCard } from "@/components/search/BookCard";
import type { BookResult } from "@/types/book";
import type { WishlistItem } from "@/types/wishlist";

interface ResultsGridProps {
  results: BookResult[];
  wishlist?: WishlistItem[];
  onWishlistToggle?: (book: BookResult) => void;
  onAddAlert?: (book: BookResult) => void;
  clickOutsEnabled?: boolean;
}

export function ResultsGrid({ results, wishlist = [], onWishlistToggle, onAddAlert, clickOutsEnabled = false }: ResultsGridProps) {
  const wishlisted = new Set(wishlist.map((w) => w.link));

  return (
    <div className="grid grid-cols-1 gap-4 min-[1024px]:grid-cols-2 2xl:hidden">
      {results.map((book, i) => (
        <BookCard
          key={`${book.link}-${i}`}
          id={`book-card-${i}`}
          listingId={book.id}
          clickOutsEnabled={clickOutsEnabled}
          title={book.title}
          author={book.author}
          publisher={book.publisher}
          site={book.site}
          price={book.price}
          oldPrice={book.oldPrice}
          discount={book.discount}
          inStock={book.inStock}
          image={book.image}
          link={book.link}
          affiliateLink={book.affiliateLink}
          isWishlisted={wishlisted.has(book.link)}
          onWishlist={onWishlistToggle ? () => onWishlistToggle(book) : undefined}
          onAlert={onAddAlert ? () => onAddAlert(book) : undefined}
        />
      ))}
    </div>
  );
}
