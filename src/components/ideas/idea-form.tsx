"use client";

// The form used to propose a new idea and to edit one.
// useActionState sends the form to a Server Action and gives back its answer
// (errors + what the user typed), plus "pending" while it is being saved.

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CATEGORY_LABELS } from "@/lib/categories";
import { OFFLINE_MESSAGE, formValues, withOfflineGuard } from "@/lib/network";
import { CATEGORIES, DESCRIPTION_MAX, DESCRIPTION_MIN, TITLE_MAX, TITLE_MIN } from "@/lib/validation/idea";
import type { IdeaFormState } from "@/app/ideas/actions";

type Props = {
  action: (state: IdeaFormState, formData: FormData) => Promise<IdeaFormState>;
  initial?: { title: string; description: string; category: string };
  submitLabel: string;
};

export function IdeaForm({ action, initial, submitLabel }: Props) {
  const [state, formAction, pending] = useActionState(
    withOfflineGuard(action, (formData) => ({
      error: OFFLINE_MESSAGE,
      values: formValues(formData, ["title", "description", "category"] as const),
    })),
    null,
  );
  const values = state?.values ?? initial ?? { title: "", description: "", category: "" };
  const errors = state?.fieldErrors ?? {};

  return (
    // key: when the server sends back values, React re-creates the inputs with them.
    <form action={formAction} className="space-y-5" key={JSON.stringify(values)} noValidate>
      {state?.error && (
        <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          {state.error}
        </p>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="title">Title</Label>
        <Input id="title" name="title" defaultValue={values.title} required minLength={TITLE_MIN} maxLength={TITLE_MAX}
          aria-invalid={!!errors.title} aria-describedby="title-error" placeholder="e.g. Monthly Hackathon" />
        <FieldError id="title-error" messages={errors.title} />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="category">Category</Label>
        <select id="category" name="category" defaultValue={values.category} required aria-invalid={!!errors.category}
          aria-describedby="category-error"
          className="h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive">
          <option value="" disabled>Choose a category…</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
          ))}
        </select>
        <FieldError id="category-error" messages={errors.category} />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" name="description" defaultValue={values.description} required rows={8}
          minLength={DESCRIPTION_MIN} maxLength={DESCRIPTION_MAX} aria-invalid={!!errors.description}
          aria-describedby="description-error" placeholder="What is the idea? Why is it useful for the club? What would it need?" />
        <FieldError id="description-error" messages={errors.description} />
      </div>

      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Saving…" : submitLabel}
      </Button>
    </form>
  );
}

function FieldError({ id, messages }: { id: string; messages?: string[] }) {
  return (
    <p id={id} className="text-sm text-destructive" aria-live="polite">
      {messages?.[0]}
    </p>
  );
}
