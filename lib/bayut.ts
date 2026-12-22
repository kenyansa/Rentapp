import "server-only";
import { DEFAULT_LOCATION_ID } from "./config";
import type { SearchQuery } from "./filters";
import type { ListResponse, Photo, PropertyDetail, PropertySummary } from "./types";

/**
 * Client for "UAE Real Estate Data API 2" (DataAPIHub) on RapidAPI, which serves Bayut listings.
 * https://rapidapi.com/DataAPIHub/api/uae-real-estate-data-api-2
 *
 * Shapes below were taken from live responses (Dec 2026), not docs. Notable quirks:
 * - `area` is in square metres (the `area_max` filter is in square feet).
 * - Photos in /property-details carry only an `id`; the image URL is built from it.
 * - Image URLs it does return point at `images.byt.com`, which does not resolve. The same paths are
 *   served by Bayut's CDN, `images.bayut.com`, so all image URLs are built against that host.
 * - Titles/descriptions are plain strings in details but `{ en }` objects in search results.
 */
const HOST = process.env.RAPIDAPI_HOST ?? "uae-real-estate-data-api-2.p.rapidapi.com";

/** Cache lifetimes in seconds. The free plan allows ~150 requests/month, so cache generously. */
const CACHE = { featured: 24 * 60 * 60, search: 6 * 60 * 60, detail: 24 * 60 * 60 };
const SQM_TO_SQFT = 10.7639;
const IMAGE_BASE = "https://images.bayut.com/thumbnails";
// RAPIDAPI_BASE_URL is only for pointing at a local mock in development/testing.
const BASE_URL = process.env.RAPIDAPI_BASE_URL ?? `https://${HOST}`;
/**
 * Time limits. A request (with retries) must finish well inside the serverless function's limit
 * (see `maxDuration` on the pages), otherwise the whole page is killed mid-render.
 */
const ATTEMPT_TIMEOUT_MS = 6_000;
const REQUEST_BUDGET_MS = 15_000;
const MAX_ATTEMPTS = 3;

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/** A short, actionable explanation for configuration problems (shown in development only). */
export function setupHint(err: unknown): string | null {
  if (!(err instanceof ApiError)) return null;
  if (err.status === 401 || err.status === 403)
    return `Your RapidAPI key is not subscribed to ${HOST}. Subscribe to the API on RapidAPI (the Pricing tab of its listing), then reload.`;
  if (err.status === 429) return "RapidAPI rate limit reached for this key. Wait a moment or upgrade your plan.";
  if (!err.status && err.message.startsWith("RAPIDAPI_KEY")) return err.message;
  return null;
}

/** Human-readable cause for expected failures (setup, quota, network); null for real bugs. */
export function describeApiError(err: unknown): string | null {
  const hint = setupHint(err);
  if (hint) return hint;
  if (isNetworkError(err)) {
    const cause = (err as Error & { cause?: { code?: string; errors?: { code?: string }[] } }).cause;
    const code = cause?.code ?? cause?.errors?.[0]?.code ?? (err as Error).name;
    return `Could not reach ${HOST} (${code}). Check your internet connection or DNS, then reload.`;
  }
  return null;
}

/** Configuration problems are expected states: log them as one-line warnings, not error stacks. */
export function logApiError(context: string, err: unknown) {
  const hint = describeApiError(err);
  if (hint) console.warn(`[bayut] ${context}: ${hint}`);
  else console.error(`[bayut] ${context} failed:`, err);
}

type Params = Record<string, string | number | undefined>;

/** Network-level failure (DNS, refused, reset, timeout): the request never got an HTTP response. */
function isNetworkError(err: unknown) {
  return err instanceof Error && (err.name === "TimeoutError" || err.name === "AbortError" || err.message === "fetch failed");
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * fetch with retries for the two transient failures we see in practice:
 * - network errors (DNS, reset, timeout), which never reached the API;
 * - 429 "Too many requests": the free plan allows about one request per second.
 * Retries stop when the time budget would be exceeded.
 */
async function fetchWithRetry(url: URL, init: RequestInit & { next?: { revalidate: number } }) {
  const deadline = Date.now() + REQUEST_BUDGET_MS;
  for (let attempt = 1; ; attempt++) {
    const remaining = deadline - Date.now();
    const timeout = Math.min(ATTEMPT_TIMEOUT_MS, remaining);
    let res: Response;
    try {
      res = await fetch(url, { ...init, signal: AbortSignal.timeout(timeout) });
    } catch (err) {
      if (!isNetworkError(err) || attempt >= MAX_ATTEMPTS || deadline - Date.now() < 1_500) throw err;
      await sleep(500);
      continue;
    }
    if (res.status !== 429 || attempt >= MAX_ATTEMPTS) return res;
    const retryAfter = Number(res.headers.get("retry-after"));
    const wait = Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : 1_200 * attempt;
    if (Date.now() + wait + 1_500 > deadline) return res;
    await res.body?.cancel();
    await sleep(wait);
  }
}

async function request<T>(path: string, params: Params, revalidate: number): Promise<T> {
  const key = process.env.RAPIDAPI_KEY;
  if (!key) throw new ApiError("RAPIDAPI_KEY is not set. Copy .env.example to .env.local and add your key.");

  const url = new URL(path, BASE_URL);
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== "") url.searchParams.set(k, String(v));
  }

  const res = await fetchWithRetry(url, {
    headers: { "x-rapidapi-key": key, "x-rapidapi-host": HOST },
    next: { revalidate },
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new ApiError(`API responded ${res.status} for ${url.pathname}: ${body.slice(0, 200)}`, res.status);
  }
  const json = (await res.json()) as { success?: boolean; data?: T; message?: string };
  if (json.success === false || json.data === undefined) {
    throw new ApiError(`API returned no data for ${url.pathname}: ${json.message ?? "unknown error"}`);
  }
  return json.data;
}

// ---- Raw response shapes (as documented; kept loose so small schema drift does not crash the site) ----

type Localized = string | Record<string, string | null> | null | undefined;
type RawPhoto = { id?: number; url?: string; title?: string | null };

interface RawProperty {
  externalID: string | number;
  title?: Localized;
  description?: Localized;
  purpose?: string;
  price?: number;
  currency?: string;
  rentFrequency?: string | null;
  rooms?: number | null;
  baths?: number | null;
  area?: number | null;
  isVerified?: boolean;
  coverPhoto?: RawPhoto | null;
  photos?: RawPhoto[];
  location?: { name?: Localized }[];
  agency?: { name?: Localized; logo?: { id?: number; url?: string } | null; logoID?: number } | null;
  contactName?: string;
  phoneNumber?: string | { mobile?: string; phone?: string } | null;
  amenities?: (string | { text?: string; amenities?: { text?: string }[] })[];
  furnishingStatus?: string | null;
  completionStatus?: string | null;
  category?: { name?: Localized }[];
  type?: string;
  permitNumber?: string;
}

interface RawSearch {
  properties?: RawProperty[];
  total?: number;
  totalPages?: number;
  page?: number;
}

const text = (v: Localized): string =>
  typeof v === "string" ? v : (v?.en ?? Object.values(v ?? {}).find(Boolean) ?? "");

const imageUrl = (id: number, size: string) => `${IMAGE_BASE}/${id}-${size}.jpeg`;

/** Build the URL from the photo id; fall back to a returned URL with its broken host fixed. */
const photo = (p: RawPhoto | null | undefined, size = "800x600"): Photo | null => {
  const url = p?.id ? imageUrl(p.id, size) : p?.url?.replace("://images.byt.com/", "://images.bayut.com/");
  return url ? { url, title: p?.title ?? null } : null;
};

function agencyLogo(agency: NonNullable<RawProperty["agency"]>) {
  const id = agency.logo?.id ?? agency.logoID;
  return id ? { url: imageUrl(id, "240x180") } : null;
}

function toSummary(raw: RawProperty): PropertySummary {
  return {
    externalID: String(raw.externalID),
    title: text(raw.title) || "Untitled listing",
    price: raw.price ?? 0,
    currency: raw.currency,
    rentFrequency: raw.rentFrequency ?? null,
    purpose: raw.purpose,
    rooms: raw.rooms ?? null,
    baths: raw.baths ?? null,
    area: raw.area ? Math.round(raw.area * SQM_TO_SQFT) : null,
    isVerified: raw.isVerified ?? false,
    coverPhoto: photo(raw.coverPhoto) ?? photo(raw.photos?.[0]),
    agency: raw.agency ? { name: text(raw.agency.name) || undefined, logo: agencyLogo(raw.agency) } : null,
    location: (raw.location ?? []).map((l) => ({ name: text(l.name) })).filter((l) => l.name),
  };
}

function toDetail(raw: RawProperty): PropertyDetail {
  const amenities = (raw.amenities ?? []).flatMap((a) =>
    typeof a === "string" ? [a] : (a.amenities?.map((x) => x.text ?? "") ?? [a.text ?? ""]),
  );
  const phone =
    typeof raw.phoneNumber === "string" ? raw.phoneNumber : (raw.phoneNumber?.mobile ?? raw.phoneNumber?.phone);
  const category = raw.category?.at(-1)?.name;
  return {
    ...toSummary(raw),
    description: text(raw.description) || undefined,
    // `type` is just "property"; the last category level ("Villas", "Apartments") is the useful one.
    type: category ? text(category) : undefined,
    furnishingStatus: raw.furnishingStatus ?? null,
    completionStatus: raw.completionStatus ?? null,
    amenities: [...new Set(amenities.filter(Boolean))],
    photos: (raw.photos ?? []).map((p) => photo(p, "1066x800")).filter((p): p is Photo => p !== null),
    phone: phone || undefined,
    contactName: raw.contactName,
    permitNumber: raw.permitNumber,
  };
}

function toList(data: RawSearch, rentFrequency?: string): ListResponse {
  const hits = (data.properties ?? []).map((p) => {
    const s = toSummary(p);
    // Search results do not carry rentFrequency; fill it from the filter when we know it.
    return s.purpose === "for-rent" && !s.rentFrequency && rentFrequency ? { ...s, rentFrequency } : s;
  });
  return { hits, total: data.total ?? hits.length, totalPages: data.totalPages ?? 1, page: data.page ?? 1 };
}

const EMPTY: ListResponse = { hits: [], total: 0, totalPages: 0, page: 1 };

/** Featured listings for the home page. Failures degrade to an empty list rather than breaking the page. */
export async function getFeatured(purpose: "for-rent" | "for-sale", count = 8): Promise<ListResponse> {
  try {
    const data = await request<RawSearch>(
      "/search-property",
      {
        purpose,
        location_ids: DEFAULT_LOCATION_ID,
        rent_frequency: purpose === "for-rent" ? "yearly" : undefined,
        page: 1,
      },
      CACHE.featured,
    );
    const list = toList(data, purpose === "for-rent" ? "yearly" : undefined);
    return { ...list, hits: list.hits.slice(0, count) };
  } catch (err) {
    logApiError(`featured ${purpose}`, err);
    return EMPTY;
  }
}

/** "3" (minimum) -> "3,4,5,...,10" because the API takes a list of exact counts (verified live). */
const atLeast = (min?: string) =>
  min ? Array.from({ length: 11 - Number(min) }, (_, i) => Number(min) + i).join(",") : undefined;

export async function searchProperties(q: SearchQuery): Promise<ListResponse> {
  const data = await request<RawSearch>(
    "/search-property",
    {
      purpose: q.purpose,
      location_ids: q.locationIds,
      property_type: q.type,
      rent_frequency: q.rentFrequency,
      price_min: q.minPrice,
      price_max: q.maxPrice,
      rooms: atLeast(q.roomsMin),
      baths: atLeast(q.bathsMin),
      area_max: q.areaMax,
      is_furnished: q.furnishingStatus,
      sort_order: q.sort,
      page: q.page,
    },
    CACHE.search,
  );
  return toList(data, q.rentFrequency);
}

/** Returns null when the listing does not exist (or was removed). */
export async function getProperty(externalID: string): Promise<PropertyDetail | null> {
  if (!/^\d{1,12}$/.test(externalID)) return null;
  try {
    const data = await request<RawProperty | null>("/property-details", { external_id: externalID }, CACHE.detail);
    return data && data.externalID ? toDetail(data) : null;
  } catch (err) {
    if (err instanceof ApiError && (err.status === 404 || err.status === 400)) return null;
    throw err;
  }
}
