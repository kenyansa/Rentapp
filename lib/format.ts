import { millify } from "millify";
import { CURRENCY } from "./config";

export function formatPrice(price: number, rentFrequency?: string | null, currency = CURRENCY): string {
  const amount = `${currency} ${millify(price, { precision: 1 })}`;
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
