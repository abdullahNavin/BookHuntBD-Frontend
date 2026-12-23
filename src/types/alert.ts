export type AlertSite =
  | "bookshoper"
  | "dheebooks"
  | "boibazar"
  | "harekrokom"
  | "eboighar"
  | "baatighar"
  | "rokomari"
  | "wafilife"
  | "prothoma";

export interface PriceAlert {
  id: string;
  listingId?: string | null;
  title: string;
  link: string;
  site: AlertSite;
  targetPrice: number;
  notifiedAt?: string | null;
  isActive: boolean;
  createdAt?: string;
  lastCheckedAt?: string | null;
  lastKnownPrice?: number | string | null;
  checkStatus?: string;
  lastError?: string | null;
  triggerGeneration?: number;
  notificationStatus?: string;
}

export interface AlertPayload {
  listingId?: string;
  title: string;
  link: string;
  site: AlertSite;
  targetPrice: number;
}

export interface UpdateAlertPayload {
  targetPrice?: number;
  isActive?: boolean;
}
