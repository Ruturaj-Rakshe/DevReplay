"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "motion/react";
import { SessionCardDeck, type SessionCard } from "@/app/sessions/session-card-deck";
import { MorphingSearchChips } from "@/components/motion/morphing-search-chips";

type SearchResult = {
  id: number;
  snippet: string;
} & (
  | { type: "recording"; timestamp: number | null }
  | { type: "blog"; matchField: "title" | "content"; blockPath: string }
);

type SearchResponse = { query: string } & ({ results: SearchResult[] } | { error: string });

function SearchPanel({ children }: { children: ReactNode }) {
  const isPresent = useIsPresent();
  const reducedMotion = useReducedMotion();

  return (
    <motion.div
      className="col-start-1 row-start-1 min-w-0 origin-top"
      inert={!isPresent}
      initial={reducedMotion ? false : {
        opacity: 0, y: -18, scaleX: 0.96, scaleY: 0.86, filter: "blur(7px)",
      }}
      animate={{ opacity: 1, y: 0, scaleX: 1, scaleY: 1, filter: "none" }}
      exit={reducedMotion ? { opacity: 0 } : {
        opacity: 0, y: -14, scaleX: 1.025, scaleY: 0.9, filter: "blur(6px)",
        transition: { duration: 0.2, ease: "easeIn" },
      }}
      transition={reducedMotion ? { duration: 0 } : {
        type: "spring", stiffness: 300, damping: 23,
        opacity: { duration: 0.22 },
        filter: { duration: 0.24 },
      }}
    >
      {children}
    </motion.div>
  );
}

function getResultHref(result: SearchResult) {
  if (result.type === "recording") {
    const path = `/sessions/${result.id}`;
    return result.timestamp === null ? path : `${path}?t=${result.timestamp}`;
  }

  const path = `/blogs/${result.id}`;
  return result.matchField === "content" && result.blockPath
    ? `${path}?block=${encodeURIComponent(result.blockPath)}`
    : path;
}

export default function UnifiedSearch({ cards, children }: { cards: SessionCard[]; children: ReactNode }) {
  const [query, setQuery] = useState("");
  const [chips, setChips] = useState<string[]>([]);
  const [response, setResponse] = useState<SearchResponse | null>(null);
  const searchQuery = query.trim() || chips[0] || "";
  const currentResponse = response?.query === searchQuery ? response : null;
  const isLoading = Boolean(searchQuery) && currentResponse === null;

  const cardsById = useMemo(
    () => new Map(cards.map((card) => [`${card.type}-${card.id}`, card])),
    [cards]
  );

  useEffect(() => {
    if (!searchQuery) return;

    const controller = new AbortController();
    const timeout = setTimeout(async () => {
      try {
        const result = await fetch(
          `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/search?q=${encodeURIComponent(searchQuery)}`,
          { credentials: "include", signal: controller.signal }
        );

        if (!result.ok) throw new Error("Search request failed");

        const results: SearchResult[] = await result.json();
        if (!controller.signal.aborted) setResponse({ query: searchQuery, results });
      } catch {
        if (!controller.signal.aborted) {
          setResponse({ query: searchQuery, error: "Couldn't search your knowledge base." });
        }
      }
    }, 400);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [searchQuery]);

  const matchingCards = currentResponse && "results" in currentResponse
    ? currentResponse.results.flatMap((result, index) => {
        const card = cardsById.get(`${result.type}-${result.id}`);
        if (!card) return [];

        return [{
          ...card,
          description: result.snippet || card.description,
          match: { index, href: getResultHref(result) },
        }];
      })
    : [];
  const visibleCards = searchQuery ? matchingCards : cards;
  const error = currentResponse && "error" in currentResponse ? currentResponse.error : "";

  return (
    <>
      <div className="session-search-sidebar">
        {children}
        <MorphingSearchChips
          className="session-search-chips justify-start"
          label="Search recordings and blogs"
          placeholder="Search your library"
          query={query}
          onQueryChange={setQuery}
          chips={chips}
          onChipsChange={setChips}
          singleChip
          maxLength={200}
          side="auto"
          loading={isLoading}
          labels={{ hint: "Enter saves the search as a chip. Remove the chip or clear the field to return to the library." }}
          actions={query || chips.length > 0 ? (
            <button
              type="button"
              aria-label="Clear search"
              className="grid size-9 place-items-center rounded-full text-muted-foreground hover:bg-foreground/10 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              onClick={() => {
                setQuery("");
                setChips([]);
              }}
            >
              <X size={16} aria-hidden="true" />
            </button>
          ) : undefined}
        />
      </div>

      <div className="session-search-panels grid w-full" aria-busy={isLoading}>
        <AnimatePresence initial={false}>
          {isLoading ? (
            <div key="loading" className="session-search-placeholder col-start-1 row-start-1" aria-hidden="true" />
          ) : (
            <SearchPanel key={searchQuery ? `search:${searchQuery}` : "library"}>
              {error ? (
                <p role="alert" className="text-center text-sm text-red-300">{error}</p>
              ) : visibleCards.length > 0 ? (
                <SessionCardDeck cards={visibleCards} />
              ) : (
                <p role="status" className="text-center text-sm text-[#b3c3bb]">
                  {searchQuery ? "No matching recordings or blogs found." : "Your blogs and recordings will appear here."}
                </p>
              )}
            </SearchPanel>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
