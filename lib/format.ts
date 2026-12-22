import { millify } from "millify";
import { AED_PER_USD, type Currency } from "./config";

/** Convert an amount from one currency to another (only AED and USD are known). */
export function convert(amount: number, from: string, to: Currency): number {
  if (from === to) return amount;
  if (from === "AED" && to === "USD") return amount / AED_PER_USD;
  if (from === "USD" && to === "AED") return amount * AED_PER_USD;
  return amount;
}

/** Format an amount already in `display` currency, e.g. "$59.9K" or "AED 220K". */
export function formatMoney(amount: number, display: Currency): string {
  const short = millify(amount, { precision: 1 });
  return display === "USD" ? `$${short}` : `AED ${short}`;
}

/** Format a listing price (in `listingCurrency`, AED when unstated) in the visitor's currency. */
export function formatPrice(
  price: number,
  display: Currency,
  rentFrequency?: string | null,
  listingCurrency = "AED",
): string {
  // Listings in a currency we cannot convert are shown as-is with their own code.
  const convertible = listingCurrency === "AED" || listingCurrency === "USD";
  const amount = convertible
    ? formatMoney(convert(price, listingCurrency, display), display)
    : `${listingCurrency} ${millify(price, { precision: 1 })}`;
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
