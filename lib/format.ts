import { millify } from "millify";
import { AED_PER_USD, DISPLAY_CURRENCY } from "./config";

/** Convert a listing price (in `currency`, AED when unstated) to the display currency. */
export function toDisplayCurrency(price: number, currency = "AED"): number {
  if (currency === DISPLAY_CURRENCY) return price;
  if (currency === "AED" && DISPLAY_CURRENCY === "USD") return price / AED_PER_USD;
  if (currency === "USD" && DISPLAY_CURRENCY === "AED") return price * AED_PER_USD;
  return price;
}

/** Format an amount already in the display currency, e.g. "$59.9K" or "AED 220K". */
export function formatMoney(amount: number): string {
  const short = millify(amount, { precision: 1 });
  return DISPLAY_CURRENCY === "USD" ? `$${short}` : `AED ${short}`;
}

export function formatPrice(price: number, rentFrequency?: string | null, currency?: string): string {
  // Listings in a currency we cannot convert are shown as-is with their own code.
  const convertible = !currency || currency === "AED" || currency === "USD";
  const amount = convertible
    ? formatMoney(toDisplayCurrency(price, currency))
    : `${currency} ${millify(price, { precision: 1 })}`;
  return rentFrequency ? `${amount} / ${rentFrequency}` : amount;
}

export function formatArea(area?: number | null): string | null {
  if (!area) return null;
  return `${Math.round(area).toLocaleString("en-US")} sqft`;
}

export function locationLabel(location?: { name: string }[]): string | null {
  if (!location?.length) return null;
  // Bayut orders location from country down to building; show the two most specific levels.
  return location
    .slice(-2)
    .map((l) => l.name)
    .reverse()
    .join(", ");
}

export function humanize(value?: string | null): string {
  if (!value) return "";
  return value.replace(/[-_]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}
