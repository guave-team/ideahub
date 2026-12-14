"use client";

import { useActionState } from "react";
import { Avatar } from "@/components/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { BIO_MAX } from "@/lib/validation/profile";
import { OFFLINE_MESSAGE, formValues, isNetworkError, withOfflineGuard } from "@/lib/network";
import { removeAvatarAction, updateProfileAction, uploadAvatarAction, type AvatarState } from "@/app/profile/actions";

type Profile = { fullName: string; username: string; bio: string | null; avatarUrl: string | null };

export function ProfileForm({ profile }: { profile: Profile }) {
  const [state, formAction, pending] = useActionState(
    withOfflineGuard(updateProfileAction, (formData) => ({
      error: OFFLINE_MESSAGE,
      values: formValues(formData, ["fullName", "username", "bio"] as const),
    })),
    null,
  );
  const values = state?.values ?? { fullName: profile.fullName, username: profile.username, bio: profile.bio ?? "" };
  const errors = state?.fieldErrors ?? {};

  return (
    <form action={formAction} className="space-y-5" key={JSON.stringify(values)} noValidate>
      <Field id="fullName" label="Full name" error={errors.fullName?.[0]}>
        <Input id="fullName" name="fullName" defaultValue={values.fullName} maxLength={100} autoComplete="name"
          aria-invalid={!!errors.fullName} />
      </Field>
      <Field id="username" label="Username" error={errors.username?.[0]} hint="You also log in with it. 3–30 letters, digits, _ or .">
        <Input id="username" name="username" defaultValue={values.username} maxLength={30} autoComplete="username"
          aria-invalid={!!errors.username} />
      </Field>
      <Field id="bio" label="Bio" error={errors.bio?.[0]} hint={`Optional, up to ${BIO_MAX} characters.`}>
        <Textarea id="bio" name="bio" defaultValue={values.bio} rows={4} maxLength={BIO_MAX}
          aria-invalid={!!errors.bio} placeholder="What do you study? What are you interested in?" />
      </Field>
      {state?.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
      {state?.ok && <p role="status" className="text-sm text-emerald-700">{state.ok}</p>}
      <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save profile"}</Button>
    </form>
  );
}

export function AvatarForm({ profile }: { profile: Profile }) {
  const [state, formAction, pending] = useActionState(withOfflineGuard(uploadAvatarAction, () => ({ error: OFFLINE_MESSAGE })), null);
  const [removeState, removeAction, removing] = useActionState(async (): Promise<AvatarState> => {
    try {
      return await removeAvatarAction();
    } catch (error) {
      if (isNetworkError(error)) return { error: OFFLINE_MESSAGE };
      throw error;
    }
  }, null);
  const message = state ?? removeState;

  return (
    <div className="flex flex-wrap items-center gap-5">
      <Avatar url={profile.avatarUrl} name={profile.fullName} size="lg" />
      <div className="space-y-2">
        <form action={formAction} className="space-y-1.5">
          <Label htmlFor="avatar">Profile picture</Label>
          <div className="flex flex-wrap gap-2">
            <Input id="avatar" name="avatar" type="file" accept="image/jpeg,image/png,image/webp" required className="max-w-xs" />
            <Button type="submit" size="sm" variant="outline" disabled={pending}>
              {pending ? "Uploading…" : "Upload"}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">JPEG, PNG or WebP, up to 2 MB.</p>
        </form>
        {profile.avatarUrl && (
          <form action={removeAction}>
            <Button type="submit" variant="ghost" size="sm" className="text-destructive" disabled={removing}>
              Remove picture
            </Button>
          </form>
        )}
        {message?.error && <p role="alert" className="text-sm text-destructive">{message.error}</p>}
        {message?.ok && <p role="status" className="text-sm text-emerald-700">{message.ok}</p>}
      </div>
    </div>
  );
}

function Field({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint && !error && <p className="text-xs text-muted-foreground">{hint}</p>}
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
