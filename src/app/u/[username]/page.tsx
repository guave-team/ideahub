import type { Metadata } from "next";
import { OG_IMAGE } from "@/lib/site";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Avatar } from "@/components/avatar";
import { IdeaCard } from "@/components/idea-card";
import { formatDate, plural } from "@/lib/format";
import { getPublicProfile } from "@/server/queries/ideas";

// Public profile (F8): what anyone can see about a member. No email, ever.

const USERNAME = /^[a-z0-9_.]{3,30}$/i;

async function loadProfile(params: PageProps<"/u/[username]">["params"]) {
  const { username } = await params;
  return USERNAME.test(username) ? getPublicProfile(username) : null;
}

export async function generateMetadata(props: PageProps<"/u/[username]">): Promise<Metadata> {
  const profile = await loadProfile(props.params);
  if (!profile) return { title: "Member not found" };
  const title = `${profile.fullName} (@${profile.username})`;
  const description = profile.bio?.slice(0, 160) ?? `${profile.fullName}'s ideas on IdeaHub.`;
  return {
    title,
    description,
    alternates: { canonical: `/u/${profile.username}` },
    openGraph: { siteName: "IdeaHub", images: [OG_IMAGE], type: "profile", title, description, url: `/u/${profile.username}` },
  };
}

export default function PublicProfilePage(props: PageProps<"/u/[username]">) {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-muted" />}>
      <Profile params={props.params} />
    </Suspense>
  );
}

async function Profile({ params }: Pick<PageProps<"/u/[username]">, "params">) {
  const profile = await loadProfile(params);
  if (!profile) notFound();

  return (
    <div className="space-y-8">
      <header className="flex items-center gap-5">
        <Avatar url={profile.avatarUrl} name={profile.fullName} size="lg" />
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight">{profile.fullName}</h1>
          <p className="text-muted-foreground">@{profile.username} · member since {formatDate(profile.createdAt)}</p>
        </div>
      </header>
      {profile.bio && <p className="whitespace-pre-line leading-7">{profile.bio}</p>}

      <section className="space-y-4" aria-labelledby="ideas-title">
        <h2 id="ideas-title" className="text-xl font-semibold">
          {plural(profile.ideas.length, "published idea")}
        </h2>
        {profile.ideas.length === 0 ? (
          <p className="text-muted-foreground">No published ideas yet.</p>
        ) : (
          <ul className="space-y-4">
            {profile.ideas.map((idea) => (
              <li key={idea.id}>
                <IdeaCard idea={idea} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
