"use client";

import { useEffect } from "react";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="container-page pt-16">
      <div className="rounded-3xl border border-dashed border-ink-200 bg-white px-6 py-16 text-center">
        <h1 className="font-display text-2xl font-semibold">Something went wrong</h1>
        <p className="mt-2 text-ink-500">We hit a snag loading this page. It is usually temporary.</p>
        <button type="button" onClick={reset} className="btn-dark mt-6">
          Try again
        </button>
      </div>
    </div>
  );
}
