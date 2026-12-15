"use client";

import { useEffect, useState } from "react";
import quotesData from "@/data/quotes.json";

interface QuoteItem {
  text: string;
  author: string;
  source?: string;
}

const STORAGE_KEY = "home_last_quote_index";
const QUOTES: QuoteItem[] = quotesData;

function pickRandomQuoteIndex(total: number, lastIndex: number | null): number {
  if (total <= 1) return 0;
  let nextIndex = Math.floor(Math.random() * total);
  if (lastIndex !== null && nextIndex === lastIndex) {
    nextIndex = (nextIndex + 1 + Math.floor(Math.random() * (total - 1))) % total;
  }
  return nextIndex;
}

export default function HomeQuote() {
  const [quote, setQuote] = useState<QuoteItem | null>(null);

  useEffect(() => {
    if (QUOTES.length === 0) return;

    let lastIndex: number | null = null;
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved !== null) {
        const parsed = parseInt(saved, 10);
        if (!Number.isNaN(parsed) && parsed >= 0 && parsed < QUOTES.length) {
          lastIndex = parsed;
        }
      }
    } catch {
      // Ignore storage access errors in private browsing modes
    }

    const nextIndex = pickRandomQuoteIndex(QUOTES.length, lastIndex);

    try {
      sessionStorage.setItem(STORAGE_KEY, String(nextIndex));
    } catch {
      // Ignore storage write errors
    }

    setQuote(QUOTES[nextIndex]);
  }, []);

  return (
    <figure
      className={`min-h-[4.5rem] text-left transition-opacity duration-500 ${quote ? "opacity-100" : "opacity-0"
        }`}
      aria-live="polite"
    >
      {quote && (
        <>
          <span className="block mb-1.5 text-[11px] tracking-wide text-neutral-400/70 dark:text-neutral-500/80">
            note to self
          </span>
          <blockquote className="text-sm leading-relaxed text-neutral-500 dark:text-neutral-400 italic">
            &ldquo;{quote.text}&rdquo;
          </blockquote>
          <figcaption className="mt-1.5 text-xs text-neutral-400 dark:text-neutral-500">
            &mdash; {quote.author}
          </figcaption>
        </>
      )}
    </figure>
  );
}
