"use client";

// Search as you type, with a 300 ms "debounce": we wait until the user stops
// typing, so "hackathon" sends 1 search instead of 9.
// Without JavaScript it still works: it's a normal form (press Enter).

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { SEARCH_MAX, feedHref, type FeedParams } from "@/lib/feed-params";

const DEBOUNCE_MS = 300;

export function SearchBox({ params }: { params: FeedParams }) {
  const router = useRouter();
  const [value, setValue] = useState(params.q);
  const [isPending, startTransition] = useTransition();

  // If the URL's search changes from OUTSIDE (e.g. "Clear filters" or the Back
  // button), show it in the box. Our own searches are skipped, so text typed
  // in the meantime is never overwritten. ("Adjusting state during render" is
  // the React-recommended way to react to a changed prop.)
  const [shownQ, setShownQ] = useState(params.q);
  const [requestedQ, setRequestedQ] = useState(params.q);
  if (params.q !== shownQ) {
    setShownQ(params.q);
    if (params.q !== requestedQ) {
      setValue(params.q);
      setRequestedQ(params.q);
    }
  }
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []); // stop the timer if the page changes

  function search(text: string) {
    const q = text.trim();
    setRequestedQ(q);
    startTransition(() => {
      router.replace(feedHref(params, { q }), { scroll: false });
    });
  }

  return (
    <form
      role="search"
      action="/"
      onSubmit={(event) => {
        event.preventDefault();
        clearTimeout(timer.current);
        search(value);
      }}
      className="relative"
    >
      {/* Keep the other filters when the form is sent without JavaScript */}
      {params.category && <input type="hidden" name="category" value={params.category} />}
      {params.sort !== "recent" && <input type="hidden" name="sort" value={params.sort} />}
      <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
      <Input
        type="search"
        name="q"
        aria-label="Search ideas"
        placeholder="Search ideas…"
        maxLength={SEARCH_MAX}
        value={value}
        onChange={(event) => {
          const text = event.target.value;
          setValue(text);
          clearTimeout(timer.current);
          timer.current = setTimeout(() => search(text), DEBOUNCE_MS);
        }}
        className="h-9 pl-8"
      />
      {isPending && (
        <span className="absolute top-1/2 right-3 -translate-y-1/2 text-xs text-muted-foreground" aria-live="polite">
          Searching…
        </span>
      )}
    </form>
  );
}
