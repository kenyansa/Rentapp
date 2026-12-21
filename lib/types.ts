export interface Photo {
  id: number;
  url: string;
  title?: string | null;
}

export interface Agency {
  name?: string;
  logo?: { url?: string } | null;
}

export interface LocationLevel {
  id?: number;
  level?: number;
  name: string;
}

export interface AmenityGroup {
  text: string;
  amenities: { text: string }[];
}

export interface PropertySummary {
  id: number;
  externalID: string;
  title: string;
  price: number;
  rentFrequency?: string | null;
  purpose?: string;
  rooms?: number | null;
  baths?: number | null;
  area?: number | null;
  isVerified?: boolean;
  coverPhoto?: Photo | null;
  agency?: Agency | null;
  location?: LocationLevel[];
}

export interface PropertyDetail extends PropertySummary {
  description?: string;
  type?: string;
  furnishingStatus?: string | null;
  amenities?: AmenityGroup[];
  photos?: Photo[];
  phoneNumber?: { mobile?: string; phone?: string; whatsapp?: string } | null;
  contactName?: string;
}

export interface ListResponse {
  hits: PropertySummary[];
  nbHits: number;
  nbPages: number;
  page: number;
}
