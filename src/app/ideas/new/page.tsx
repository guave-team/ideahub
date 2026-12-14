import type { Metadata } from "next";
import { Suspense } from "react";
import { IdeaForm } from "@/components/ideas/idea-form";
import { requireUser } from "@/server/session";
import { createIdeaAction } from "@/app/ideas/actions";

export const metadata: Metadata = { title: "Propose an idea", robots: { index: false } };

export default function NewIdeaPage() {
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Propose an idea</h1>
        <p className="text-muted-foreground">
          The admin reviews every new idea before it appears in the feed.
        </p>
      </header>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-muted" />}>
        <MembersOnly>
          <IdeaForm action={createIdeaAction} submitLabel="Submit for review" />
        </MembersOnly>
      </Suspense>
    </div>
  );
}

/** Visitors are sent to the login page, then come back here (BR05). */
async function MembersOnly({ children }: { children: React.ReactNode }) {
  await requireUser("/ideas/new");
  return children;
}
