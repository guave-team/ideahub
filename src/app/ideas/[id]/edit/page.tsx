import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { IdeaForm } from "@/components/ideas/idea-form";
import { canEdit } from "@/server/ideas/rules";
import { getMyIdea } from "@/server/ideas/service";
import { requireUser } from "@/server/session";
import { updateIdeaAction } from "@/app/ideas/actions";

export const metadata: Metadata = { title: "Edit idea", robots: { index: false } };

export default function EditIdeaPage(props: PageProps<"/ideas/[id]/edit">) {
  return (
    <div className="space-y-6">
      <Link href="/my-ideas" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden /> My ideas
      </Link>
      <h1 className="text-3xl font-bold tracking-tight">Edit idea</h1>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-muted" />}>
        <EditForm params={props.params} />
      </Suspense>
    </div>
  );
}

async function EditForm({ params }: Pick<PageProps<"/ideas/[id]/edit">, "params">) {
  const { id: rawId } = await params;
  const user = await requireUser(`/ideas/${rawId}/edit`);
  const id = Number(rawId);
  // BR08: only the author finds their idea here; for everyone else it doesn't exist.
  const idea = Number.isInteger(id) && id > 0 && id <= 2_147_483_647 ? await getMyIdea(Number(user.id), id) : null;
  if (!idea) notFound();

  if (!canEdit(idea.status)) {
    return <p className="rounded-lg border p-4 text-muted-foreground">Archived ideas can&apos;t be edited.</p>;
  }

  return (
    <>
      <p className="rounded-lg border bg-muted/50 p-3 text-sm">
        {idea.status === "PENDING"
          ? "This idea is waiting for review. You can still change it."
          : "Saving your changes sends the idea back to the admin for review" +
            (idea.status === "APPROVED" ? ", so it will leave the feed until it is approved again." : ".")}
      </p>
      <IdeaForm
        action={updateIdeaAction.bind(null, idea.id)}
        initial={{ title: idea.title, description: idea.description, category: idea.category }}
        submitLabel={idea.status === "PENDING" ? "Save changes" : "Save and resubmit"}
      />
    </>
  );
}
