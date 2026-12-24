import type { BookResult } from "@/types/book";

export interface GroupedBook {
  groupKey: string;
  title: string;
  author?: string;
  publisher?: string;
  edition?: string;
  format?: string;
  image?: string;
  primaryBook: BookResult;
  offers: BookResult[];
  lowestInStockPrice: number | null;
}

function normalizeText(value: string | undefined): string {
  if (!value) return "";
  return value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, " ")
    .trim();
}

function normalizeIsbn(value: string | undefined): string {
  if (!value) return "";
  return value.replace(/[^0-9Xx]/g, "").toUpperCase();
}

function getReliableGroupKey(book: BookResult): string {
  const isbn13 = normalizeIsbn(book.isbn13);
  if (isbn13.length === 13) return `isbn13:${isbn13}`;

  const isbn10 = normalizeIsbn(book.isbn10);
  if (isbn10.length === 10) return `isbn10:${isbn10}`;

  const titleNorm = normalizeText(book.title);
  const authorNorm = normalizeText(book.author);

  // Only group without ISBN when both title and author are present so we never collapse different books.
  if (!titleNorm || !authorNorm) {
    return `offer:${book.site}:${book.link}`;
  }

  const editionNorm = normalizeText(book.edition);
  const formatNorm = normalizeText(book.format);
  return `book:${titleNorm}|${authorNorm}|${editionNorm}|${formatNorm}`;
}

export function groupBookOffers(results: BookResult[]): GroupedBook[] {
  const groups = new Map<string, BookResult[]>();

  for (const book of results) {
    const key = getReliableGroupKey(book);
    const list = groups.get(key);
    if (list) list.push(book);
    else groups.set(key, [book]);
  }

  const grouped: GroupedBook[] = [];

  for (const [groupKey, offers] of groups) {
    // Out-of-stock offers always go last; within same stock group, lower price first.
    const sortedOffers = [...offers].sort((a, b) => {
      const aOut = a.inStock === false ? 1 : 0;
      const bOut = b.inStock === false ? 1 : 0;
      if (aOut !== bOut) return aOut - bOut;
      return a.price - b.price;
    });

    const inStockOffers = sortedOffers.filter((offer) => offer.inStock !== false);
    const lowestInStockPrice =
      sortedOffers.length > 1 && inStockOffers.length > 0
        ? Math.min(...inStockOffers.map((offer) => offer.price))
        : null;

    const primaryBook = sortedOffers.find((offer) => Boolean(offer.image)) ?? sortedOffers[0];
    const withMeta = sortedOffers.find((offer) => offer.author || offer.publisher || offer.edition || offer.format) ?? primaryBook;

    grouped.push({
      groupKey,
      title: sortedOffers[0].title,
      author: withMeta.author,
      publisher: withMeta.publisher,
      edition: withMeta.edition,
      format: withMeta.format,
      image: primaryBook.image,
      primaryBook: sortedOffers[0],
      offers: sortedOffers,
      lowestInStockPrice,
    });
  }

  return grouped;
}
