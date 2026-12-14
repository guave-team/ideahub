import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AvatarForm, ProfileForm } from "@/components/profile/profile-forms";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getProfileForEdit } from "@/server/profile/service";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "My profile", robots: { index: false } };

export default function ProfilePage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">My profile</h1>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-muted" />}>
        <ProfileEditor />
      </Suspense>
    </div>
  );
}

async function ProfileEditor() {
  const user = await requireUser("/profile");
  const profile = await getProfileForEdit(Number(user.id));
  if (!profile) return null;

  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        Others see your public profile at{" "}
        <Link href={`/u/${profile.username}`} className="text-primary underline underline-offset-2 hover:no-underline">/u/{profile.username}</Link>.
        Your email ({profile.email}) is never shown.
      </p>
      <Card>
        <CardContent>
          <AvatarForm profile={profile} />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Your details</CardTitle>
        </CardHeader>
        <CardContent>
          <ProfileForm profile={profile} />
        </CardContent>
      </Card>
    </div>
  );
}
