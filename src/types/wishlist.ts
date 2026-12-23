export interface WishlistItem {
  id: string;
  listingId?: string | null;
  title: string;
  author?: string;
  site?: string | null;
  price?: number | null;
  link: string;
  image?: string | null;
  createdAt?: string;
}

export interface WishlistPayload {
  listingId?: string;
  title: string;
  author?: string;
  site: string;
  price: number;
  link: string;
  image?: string;
}
