import { AED_PER_USD, DEFAULT_LOCATION_ID, type Currency } from "./config";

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
  | "type"
  | "minPrice"
  | "maxPrice"
  | "roomsMin"
  | "bathsMin"
  | "areaMax"
  | "furnishingStatus"
  | "sort";

const range = (from: number, to: number): FilterOption[] =>
  Array.from({ length: to - from + 1 }, (_, i) => ({ label: `${i + from}+`, value: String(i + from) }));

/*
 * Price filters: the URL always holds AED (the API's unit), so a shared link means the same thing
 * in either currency. Each currency gets its own round-number steps; USD steps are stored as their
 * AED equivalent.
 */
const PRICE_STEPS: Record<Currency, Record<"minPrice" | "maxPrice", number[]>> = {
  USD: {
    minPrice: [2_500, 5_000, 10_000, 15_000, 25_000, 50_000, 100_000, 250_000, 500_000],
    maxPrice: [10_000, 15_000, 25_000, 50_000, 100_000, 250_000, 500_000, 1_000_000, 2_500_000, 5_000_000],
  },
  AED: {
    minPrice: [10_000, 20_000, 30_000, 50_000, 85_000, 100_000, 250_000, 500_000, 1_000_000],
    maxPrice: [50_000, 85_000, 110_000, 200_000, 500_000, 1_000_000, 2_500_000, 5_000_000, 10_000_000],
  },
};

const toAed = (amount: number, currency: Currency) => Math.round(currency === "USD" ? amount * AED_PER_USD : amount);

export function priceLabel(aed: number, currency: Currency): string {
  const amount = currency === "USD" ? Math.round(aed / AED_PER_USD) : aed;
  return `${currency === "USD" ? "$" : "AED "}${amount.toLocaleString("en-US")}`;
}

/** Options for a price filter in the visitor's currency (values in AED). */
export function priceOptions(key: "minPrice" | "maxPrice", currency: Currency): FilterOption[] {
  return PRICE_STEPS[currency][key].map((v) => {
    const aed = toAed(v, currency);
    return { label: priceLabel(aed, currency), value: String(aed) };
  });
}

export const isPriceKey = (key: FilterKey): key is "minPrice" | "maxPrice" => key === "minPrice" || key === "maxPrice";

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
    key: "type",
    label: "Property type",
    options: [
      { label: "Apartment", value: "apartments" },
      { label: "Townhouse", value: "townhouses" },
      { label: "Villa", value: "villas" },
      { label: "Penthouse", value: "penthouse" },
      { label: "Hotel apartment", value: "hotel-apartments" },
      { label: "Villa compound", value: "villa-compound" },
      { label: "Residential plot", value: "residential-plots" },
      { label: "Residential floor", value: "residential-floors" },
      { label: "Residential building", value: "residential-building" },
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
    options: [], // see priceOptions()
  },
  {
    key: "maxPrice",
    label: "Max price",
    options: [], // see priceOptions()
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
      { label: "Popular", value: "popular" },
      { label: "Newest", value: "latest" },
      { label: "Verified first", value: "verified" },
      { label: "Lowest price", value: "lowest_price" },
      { label: "Highest price", value: "highest_price" },
    ],
  },
];

export type SearchParams = Record<string, string | string[] | undefined>;

export interface SearchQuery {
  purpose: string;
  rentFrequency?: string;
  type?: string;
  minPrice?: string;
  maxPrice?: string;
  roomsMin?: string;
  bathsMin?: string;
  areaMax?: string;
  furnishingStatus?: string;
  sort: string;
  locationIds: string;
  page: number;
}

const allowed = new Map(FILTERS.map((f) => [f.key, new Set(f.options.map((o) => o.value))]));

function pick(params: SearchParams, key: FilterKey): string | undefined {
  const raw = params[key];
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value) return undefined;
  // Prices: any whole number of dirhams in a sane range (values differ per display currency).
  if (isPriceKey(key)) return /^\d{1,10}$/.test(value) && Number(value) > 0 ? value : undefined;
  // Everything else: only values we offer in the UI, so nothing arbitrary is forwarded upstream.
  return allowed.get(key)?.has(value) ? value : undefined;
}

/** Turn untrusted URL search params into a validated query for the listings API. */
export function parseSearchParams(params: SearchParams): SearchQuery {
  const purpose = pick(params, "purpose") ?? "for-rent";
  const pageRaw = Number(Array.isArray(params.page) ? params.page[0] : params.page);
  return {
    purpose,
    rentFrequency: purpose === "for-rent" ? pick(params, "rentFrequency") : undefined,
    type: pick(params, "type"),
    minPrice: pick(params, "minPrice"),
    maxPrice: pick(params, "maxPrice"),
    roomsMin: pick(params, "roomsMin"),
    bathsMin: pick(params, "bathsMin"),
    areaMax: pick(params, "areaMax"),
    furnishingStatus: pick(params, "furnishingStatus"),
    sort: pick(params, "sort") ?? "popular",
    locationIds: DEFAULT_LOCATION_ID,
    page: Number.isInteger(pageRaw) && pageRaw > 0 && pageRaw <= 50 ? pageRaw : 1,
  };
}
