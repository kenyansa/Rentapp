export const SITE_NAME = "Magnum Properties";
export const SITE_DESCRIPTION =
  "Find apartments, villas and townhouses to rent or buy. Verified listings, transparent prices, real photos.";
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

/** Fallback currency when a listing does not state one (Bayut prices are in UAE dirhams). */
export const CURRENCY = "AED";

/** Default location: Dubai. Look up other IDs with the API's /autocomplete endpoint. */
export const DEFAULT_LOCATION_ID = "5002";
export const RESULTS_PER_PAGE = 24;
