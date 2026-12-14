// The feed's options live in the URL: /?q=linux&category=EVENT&sort=popular&page=2
// That makes every search shareable and bookmarkable, and "Back" works.
// Anything invalid in the URL falls back to a safe default.

import { CATEGORIES } from "@/lib/validation/idea";
import type { Category } from "@/generated/prisma/enums";

export type FeedSort = "recent" | "popular";

export type FeedParams = {
  q: string;
  category: Category | null;
  sort: FeedSort;
  page: number;
};

export const SEARCH_MAX = 100;

type RawParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

export function parseFeedParams(raw: RawParams): FeedParams {
  const q = first(raw.q).trim().slice(0, SEARCH_MAX);
  const category = CATEGORIES.find((c) => c === first(raw.category).toUpperCase()) ?? null;
  const sort: FeedSort = first(raw.sort) === "popular" ? "popular" : "recent";
  const page = Number(first(raw.page));
  return { q, category, sort, page: Number.isInteger(page) && page > 0 ? page : 1 };
}

/** Builds a feed URL from the current options plus some changes. Defaults are left out. */
export function feedHref(current: FeedParams, changes: Partial<FeedParams> = {}): string {
  const next = { ...current, page: 1, ...changes }; // changing a filter goes back to page 1
  const search = new URLSearchParams();
  if (next.q) search.set("q", next.q);
  if (next.category) search.set("category", next.category);
  if (next.sort !== "recent") search.set("sort", next.sort);
  if (next.page > 1) search.set("page", String(next.page));
  const query = search.toString();
  return query ? `/?${query}` : "/";
}
