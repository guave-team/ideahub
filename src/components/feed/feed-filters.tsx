import Link from "next/link";
import { SearchBox } from "@/components/feed/search-box";
import { buttonVariants } from "@/components/ui/button";
import { CATEGORY_LABELS } from "@/lib/categories";
import { feedHref, type FeedParams, type FeedSort } from "@/lib/feed-params";
import { cn } from "@/lib/utils";
import { CATEGORIES } from "@/lib/validation/idea";

const SORTS: { value: FeedSort; label: string }[] = [
  { value: "recent", label: "Recent" },
  { value: "popular", label: "Popular" },
];

/** Search box, category chips and sort switch. Plain links: they work without JavaScript. */
export function FeedFilters({ params }: { params: FeedParams }) {
  const chip = (active: boolean) =>
    cn(buttonVariants({ variant: active ? "default" : "outline", size: "sm" }), "rounded-full");

  return (
    <div className="space-y-3">
      <SearchBox params={params} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Filter by category" className="flex flex-wrap gap-2">
          <Link href={feedHref(params, { category: null })} className={chip(!params.category)}
            aria-current={!params.category ? "true" : undefined}>
            All
          </Link>
          {CATEGORIES.map((c) => (
            <Link key={c} href={feedHref(params, { category: c })} className={chip(params.category === c)}
              aria-current={params.category === c ? "true" : undefined}>
              {CATEGORY_LABELS[c]}
            </Link>
          ))}
        </nav>
        <nav aria-label="Sort ideas" className="flex gap-1 rounded-lg bg-muted p-1 text-sm">
          {SORTS.map((s) => (
            <Link key={s.value} href={feedHref(params, { sort: s.value })}
              aria-current={params.sort === s.value ? "true" : undefined}
              className={cn("rounded-md px-3 py-1",
                params.sort === s.value ? "bg-background font-medium shadow-sm" : "text-muted-foreground hover:text-foreground")}>
              {s.label}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}
