import "server-only";
import { DEFAULT_LOCATION_ID, RESULTS_PER_PAGE } from "./config";
import type { SearchQuery } from "./filters";
import type { ListResponse, PropertyDetail } from "./types";

const HOST = process.env.RAPIDAPI_HOST ?? "bayut.p.rapidapi.com";
const BASE_URL = `https://${HOST}`;
const TIMEOUT_MS = 10_000;

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(path: string, params: Record<string, string | number | undefined>, revalidate: number) {
  const key = process.env.RAPIDAPI_KEY;
  if (!key) throw new ApiError("RAPIDAPI_KEY is not set. Copy .env.example to .env.local and add your key.");

  const url = new URL(path, BASE_URL);
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== "") url.searchParams.set(k, String(v));
  }

  const res = await fetch(url, {
    headers: { "X-RapidAPI-Key": key, "X-RapidAPI-Host": HOST },
    next: { revalidate },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

  if (!res.ok) throw new ApiError(`Bayut API responded ${res.status} for ${url.pathname}`, res.status);
  return (await res.json()) as T;
}

const EMPTY: ListResponse = { hits: [], nbHits: 0, nbPages: 0, page: 0 };

/** Featured listings for the home page. Failures degrade to an empty list rather than breaking the page. */
export async function getFeatured(purpose: "for-rent" | "for-sale", count = 8): Promise<ListResponse> {
  try {
    const data = await request<ListResponse>(
      "/properties/list",
      { locationExternalIDs: DEFAULT_LOCATION_ID, purpose, hitsPerPage: count },
      60 * 60,
    );
    return { ...EMPTY, ...data, hits: data.hits ?? [] };
  } catch (err) {
    console.error("[bayut] getFeatured failed:", err);
    return EMPTY;
  }
}

export async function searchProperties(q: SearchQuery): Promise<ListResponse> {
  const data = await request<ListResponse>(
    "/properties/list",
    {
      locationExternalIDs: q.locationExternalIDs,
      purpose: q.purpose,
      categoryExternalID: q.categoryExternalID,
      rentFrequency: q.rentFrequency,
      priceMin: q.minPrice,
      priceMax: q.maxPrice,
      roomsMin: q.roomsMin,
      bathsMin: q.bathsMin,
      areaMax: q.areaMax,
      furnishingStatus: q.furnishingStatus,
      sort: q.sort,
      hitsPerPage: RESULTS_PER_PAGE,
      // The API's pages are zero-based; ours are one-based.
      page: q.page - 1,
    },
    10 * 60,
  );
  return { ...EMPTY, ...data, hits: data.hits ?? [] };
}

/** Returns null when the listing does not exist (or was removed). */
export async function getProperty(externalID: string): Promise<PropertyDetail | null> {
  if (!/^\d{1,12}$/.test(externalID)) return null;
  try {
    const data = await request<PropertyDetail | null>("/properties/detail", { externalID }, 60 * 60);
    return data && data.externalID ? data : null;
  } catch (err) {
    if (err instanceof ApiError && (err.status === 404 || err.status === 400)) return null;
    throw err;
  }
}
