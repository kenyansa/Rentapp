/** Normalised shapes used by the UI. lib/bayut.ts maps the raw API responses into these. */

export interface Photo {
  url: string;
  title?: string | null;
}

export interface Agency {
  name?: string;
  logo?: { url?: string } | null;
}

export interface PropertySummary {
  externalID: string;
  title: string;
  price: number;
  currency?: string;
  rentFrequency?: string | null;
  purpose?: string;
  rooms?: number | null;
  baths?: number | null;
  area?: number | null;
  isVerified?: boolean;
  coverPhoto?: Photo | null;
  agency?: Agency | null;
  location?: { name: string }[];
}

export interface PropertyDetail extends PropertySummary {
  description?: string;
  type?: string;
  furnishingStatus?: string | null;
  completionStatus?: string | null;
  amenities: string[];
  photos: Photo[];
  phone?: string;
  contactName?: string;
  permitNumber?: string;
}

export interface ListResponse {
  hits: PropertySummary[];
  total: number;
  totalPages: number;
  page: number;
}
