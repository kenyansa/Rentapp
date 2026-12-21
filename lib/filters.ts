import { DEFAULT_LOCATION_ID } from "./config";

export interface FilterOption {
  label: string;
  value: string;
}

export interface FilterDefinition {
  key: FilterKey;
  label: string;
  options: FilterOption[];
}

export type FilterKey =
  | "purpose"
  | "rentFrequency"
  | "categoryExternalID"
  | "minPrice"
  | "maxPrice"
  | "roomsMin"
  | "bathsMin"
  | "areaMax"
  | "furnishingStatus"
  | "sort";

const range = (from: number, to: number): FilterOption[] =>
  Array.from({ length: to - from + 1 }, (_, i) => ({ label: `${i + from}+`, value: String(i + from) }));

const prices = (values: number[]): FilterOption[] =>
  values.map((v) => ({ label: v.toLocaleString("en-US"), value: String(v) }));

export const FILTERS: FilterDefinition[] = [
  {
    key: "purpose",
    label: "Purpose",
    options: [
      { label: "Rent", value: "for-rent" },
      { label: "Buy", value: "for-sale" },
    ],
  },
  {
    key: "categoryExternalID",
    label: "Property type",
    options: [
      { label: "Apartment", value: "4" },
      { label: "Townhouse", value: "16" },
      { label: "Villa", value: "3" },
      { label: "Penthouse", value: "18" },
      { label: "Hotel apartment", value: "21" },
      { label: "Villa compound", value: "19" },
      { label: "Residential plot", value: "14" },
      { label: "Residential floor", value: "12" },
      { label: "Residential building", value: "17" },
    ],
  },
  {
    key: "rentFrequency",
    label: "Rent frequency",
    options: [
      { label: "Daily", value: "daily" },
      { label: "Weekly", value: "weekly" },
      { label: "Monthly", value: "monthly" },
      { label: "Yearly", value: "yearly" },
    ],
  },
  {
    key: "minPrice",
    label: "Min price",
    options: prices([10_000, 20_000, 30_000, 40_000, 50_000, 60_000, 85_000, 100_000, 250_000, 500_000]),
  },
  {
    key: "maxPrice",
    label: "Max price",
    options: prices([
      50_000, 85_000, 110_000, 160_000, 200_000, 300_000, 500_000, 750_000, 1_000_000, 2_500_000, 5_000_000,
      10_000_000,
    ]),
  },
  { key: "roomsMin", label: "Bedrooms", options: range(1, 7) },
  { key: "bathsMin", label: "Bathrooms", options: range(1, 6) },
  {
    key: "areaMax",
    label: "Max area (sqft)",
    options: [1_000, 2_000, 3_000, 5_000, 10_000, 20_000, 35_000].map((v) => ({
      label: v.toLocaleString("en-US"),
      value: String(v),
    })),
  },
  {
    key: "furnishingStatus",
    label: "Furnishing",
    options: [
      { label: "Furnished", value: "furnished" },
      { label: "Unfurnished", value: "unfurnished" },
    ],
  },
  {
    key: "sort",
    label: "Sort by",
    options: [
      { label: "Highest price", value: "price-desc" },
      { label: "Lowest price", value: "price-asc" },
      { label: "Newest", value: "date-desc" },
      { label: "Verified first", value: "verified-score" },
      { label: "Popular", value: "city-level-score" },
    ],
  },
];

export type SearchParams = Record<string, string | string[] | undefined>;

export interface SearchQuery {
  purpose: string;
  rentFrequency?: string;
  categoryExternalID: string;
  minPrice?: string;
  maxPrice?: string;
  roomsMin?: string;
  bathsMin?: string;
  areaMax?: string;
  furnishingStatus?: string;
  sort: string;
  locationExternalIDs: string;
  page: number;
}

const allowed = new Map(FILTERS.map((f) => [f.key, new Set(f.options.map((o) => o.value))]));

function pick(params: SearchParams, key: FilterKey): string | undefined {
  const raw = params[key];
  const value = Array.isArray(raw) ? raw[0] : raw;
  // Only accept values we offer in the UI, so nothing arbitrary is forwarded upstream.
  return value && allowed.get(key)?.has(value) ? value : undefined;
}

/** Turn untrusted URL search params into a validated query for the listings API. */
export function parseSearchParams(params: SearchParams): SearchQuery {
  const purpose = pick(params, "purpose") ?? "for-rent";
  const pageRaw = Number(Array.isArray(params.page) ? params.page[0] : params.page);
  return {
    purpose,
    rentFrequency: purpose === "for-rent" ? pick(params, "rentFrequency") : undefined,
    categoryExternalID: pick(params, "categoryExternalID") ?? "4",
    minPrice: pick(params, "minPrice"),
    maxPrice: pick(params, "maxPrice"),
    roomsMin: pick(params, "roomsMin"),
    bathsMin: pick(params, "bathsMin"),
    areaMax: pick(params, "areaMax"),
    furnishingStatus: pick(params, "furnishingStatus"),
    sort: pick(params, "sort") ?? "city-level-score",
    locationExternalIDs: DEFAULT_LOCATION_ID,
    page: Number.isInteger(pageRaw) && pageRaw > 0 && pageRaw <= 50 ? pageRaw : 1,
  };
}
