import Link from "next/link";
import { BellRing } from "lucide-react";
import { plural } from "@/lib/format";
import { countPending } from "@/server/ideas/admin-service";
import { getSession, isAdmin } from "@/server/session";

/** Home-page reminder shown only to admins when ideas are waiting for review. */
export async function ReviewNotice() {
  const session = await getSession();
  if (!session || !isAdmin(session.user)) return null;
  const pending = await countPending();
  if (pending === 0) return null;

  return (
    <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/30 bg-sky-50 px-4 py-3">
      <p className="flex items-center gap-2 font-medium text-sky-900">
        <BellRing className="size-5 text-primary" aria-hidden />
        {plural(pending, "idea")} waiting for your review
      </p>
      <Link href="/admin" className="font-semibold text-primary underline underline-offset-2 hover:no-underline">
        Review now →
      </Link>
    </div>
  );
}
