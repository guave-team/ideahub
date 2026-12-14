// FOR AUTOMATED TESTS ONLY. The browser tests reset the database directly
// (seed script), which goes around the app, so they call this to clear the
// app's cache too. It does nothing in production.

import { revalidateTag } from "next/cache";

export async function POST() {
  if (process.env.NODE_ENV === "production") {
    return new Response("Not found", { status: 404 });
  }
  revalidateTag("ideas", { expire: 0 });
  return Response.json({ ok: true });
}
