"use server";

import { cookies } from "next/headers";
import { CURRENCY_COOKIE, isCurrency } from "@/lib/config";

export async function setCurrency(currency: string) {
  if (!isCurrency(currency)) return;
  // Setting a cookie in a server action re-renders the current page with the new value.
  (await cookies()).set(CURRENCY_COOKIE, currency, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
}
