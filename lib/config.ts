export const SITE_NAME = "Magnum Properties";
export const SITE_DESCRIPTION =
  "Find apartments, villas and townhouses to rent or buy. Verified listings, transparent prices, real photos.";
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

/**
 * Prices arrive in UAE dirhams and are shown in US dollars. The dirham is pegged to the dollar
 * at a fixed 3.6725 AED per USD, so no live exchange-rate service is needed.
 * Set DISPLAY_CURRENCY to "AED" to show the original prices instead.
 */
export const DISPLAY_CURRENCY: "USD" | "AED" = "USD";
export const AED_PER_USD = 3.6725;

/** Default location: Dubai. Look up other IDs with the API's /autocomplete endpoint. */
export const DEFAULT_LOCATION_ID = "5002";
export const RESULTS_PER_PAGE = 24;
