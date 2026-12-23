export interface BookResult {
  id?: string;
  title: string;
  author?: string;
  publisher?: string;
  isbn13?: string;
  isbn10?: string;
  edition?: string;
  format?: string;
  site: string;
  price: number;
  oldPrice?: number;
  discount?: number;
  inStock?: boolean | null;
  image?: string;
  link: string;
  affiliateLink?: string;
}

export interface SearchResponse {
  results: BookResult[];
  failed: string[];
  errors?: Array<{ site: string; code: string; message: string }>;
  cachedAt?: string | null;
  query: string;
  cached: boolean;
  total: number;
  facets?: {
    sites: Record<string, number>;
    price: { min: number | null; max: number | null };
    stock: { inStock: number; outOfStock: number; unknown: number };
  };
  page: number;
  limit: number;
  totalPages: number;
  fetchedAt: string;
}

export interface BookFilters {
  sort?: string;
  site?: string;
  page?: number;
  minPrice?: string;
  maxPrice?: string;
  minDiscount?: string;
  stock?: "in_stock" | "out_of_stock" | "unknown";
}
