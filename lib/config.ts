export const SITE_NAME = "Magnum Properties";
export const SITE_DESCRIPTION =
  "Find apartments, villas and townhouses to rent or buy. Verified listings, transparent prices, real photos.";
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

/**
 * Prices arrive in UAE dirhams. Visitors choose USD or AED with the navbar toggle (stored in a
 * cookie). The dirham is pegged to the dollar at a fixed 3.6725 AED per USD, so no live
 * exchange-rate service is needed.
 */
export const CURRENCIES = ["USD", "AED"] as const;
export type Currency = (typeof CURRENCIES)[number];
export const DEFAULT_CURRENCY: Currency = "USD";
export const CURRENCY_COOKIE = "currency";
export const AED_PER_USD = 3.6725;

export const isCurrency = (v: unknown): v is Currency => CURRENCIES.includes(v as Currency);

/** Default location: Dubai. Look up other IDs with the API's /autocomplete endpoint. */
export const DEFAULT_LOCATION_ID = "5002";
export const RESULTS_PER_PAGE = 24;
