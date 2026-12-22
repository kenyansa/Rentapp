"use client";

import { useOptimistic, useTransition } from "react";
import clsx from "clsx";
import { setCurrency } from "@/app/actions";
import { CURRENCIES, type Currency } from "@/lib/config";

export default function CurrencyToggle({ currency, className }: { currency: Currency; className?: string }) {
  const [pending, startTransition] = useTransition();
  const [shown, setShown] = useOptimistic(currency);

  const choose = (next: Currency) => {
    if (next === shown) return;
    startTransition(async () => {
      setShown(next);
      await setCurrency(next);
    });
  };

  return (
    <div
      role="radiogroup"
      aria-label="Currency"
      aria-busy={pending}
      className={clsx("inline-grid grid-cols-2 gap-0.5 rounded-full bg-ink-100 p-0.5", className)}
    >
      {CURRENCIES.map((c) => (
        <button
          key={c}
          type="button"
          role="radio"
          aria-checked={shown === c}
          onClick={() => choose(c)}
          className={clsx(
            "rounded-full px-3 py-1.5 text-xs font-bold transition",
            shown === c ? "bg-white text-ink-900 shadow-sm" : "text-ink-500 hover:text-ink-900",
          )}
        >
          {c}
        </button>
      ))}
    </div>
  );
}
