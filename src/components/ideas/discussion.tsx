"use client";

import { useActionState, useId, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatDate } from "@/lib/format";
import { COMMENT_MAX } from "@/lib/validation/comment";
import { OFFLINE_MESSAGE, isNetworkError } from "@/lib/network";
import { addCommentAction, deleteCommentAction, editCommentAction } from "@/app/ideas/[id]/comment-actions";

export type DiscussionComment = {
  id: number;
  content: string;
  createdAt: Date;
  updatedAt: Date;
  userId: number;
  user: { username: string };
};

type Viewer = { id: number; isAdmin: boolean } | null;

/** The list of comments, with edit/delete buttons where the viewer is allowed. */
export function CommentList({ comments, viewer }: { comments: DiscussionComment[]; viewer: Viewer }) {
  if (comments.length === 0) return <p className="text-muted-foreground">No comments yet. Start the discussion!</p>;
  return (
    <ul className="space-y-3">
      {comments.map((comment) => (
        <li key={comment.id}>
          <CommentItem comment={comment} viewer={viewer} />
        </li>
      ))}
    </ul>
  );
}

function CommentItem({ comment, viewer }: { comment: DiscussionComment; viewer: Viewer }) {
  const [editing, setEditing] = useState(false);
  const [deleting, startDelete] = useTransition();
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const isAuthor = viewer?.id === comment.userId;
  const canDelete = isAuthor || !!viewer?.isAdmin; // BR08 + admin moderation
  // "edited" if it changed more than a second after it was written
  const edited = new Date(comment.updatedAt).getTime() - new Date(comment.createdAt).getTime() > 1000;

  function onDelete() {
    const question = isAuthor ? "Delete your comment?" : `Delete @${comment.user.username}'s comment as admin?`;
    if (!window.confirm(question)) return;
    startDelete(async () => {
      try {
        const result = await deleteCommentAction(comment.id);
        if (result?.error) setDeleteError(result.error);
      } catch (error) {
        if (!isNetworkError(error)) throw error;
        setDeleteError(OFFLINE_MESSAGE);
      }
    });
  }

  return (
    <article className="rounded-lg border p-4" aria-label={`Comment by @${comment.user.username}`}>
      <p className="mb-1 text-sm text-muted-foreground">
        <span className="font-medium text-foreground">@{comment.user.username}</span> · {formatDate(comment.createdAt)}
        {edited && " · edited"}
      </p>

      {editing ? (
        <CommentForm
          action={editCommentAction.bind(null, comment.id)}
          initial={comment.content}
          submitLabel="Save"
          label="Edit your comment"
          onDone={() => setEditing(false)}
          onCancel={() => setEditing(false)}
        />
      ) : (
        <p className="whitespace-pre-line">{comment.content}</p>
      )}

      {!editing && (isAuthor || canDelete) && (
        <div className="mt-2 flex gap-1">
          {isAuthor && (
            <Button variant="ghost" size="xs" onClick={() => setEditing(true)}>
              Edit
            </Button>
          )}
          {canDelete && (
            <Button variant="ghost" size="xs" className="text-destructive" onClick={onDelete} disabled={deleting}>
              {deleting ? "Deleting…" : "Delete"}
            </Button>
          )}
        </div>
      )}
      {deleteError && <p role="alert" className="mt-1 text-sm text-destructive">{deleteError}</p>}
    </article>
  );
}

type FormAction = (state: Awaited<ReturnType<typeof addCommentAction>>, formData: FormData) => ReturnType<typeof addCommentAction>;

/** Used for new comments and for editing one. */
export function CommentForm({
  action,
  initial = "",
  submitLabel,
  label,
  onDone,
  onCancel,
}: {
  action: FormAction;
  initial?: string;
  submitLabel: string;
  label: string;
  onDone?: () => void;
  onCancel?: () => void;
}) {
  const [state, formAction, pending] = useActionState(async (prev: Awaited<ReturnType<FormAction>>, formData: FormData) => {
    try {
      const result = await action(prev, formData);
      if (result?.ok) onDone?.();
      return result;
    } catch (error) {
      if (!isNetworkError(error)) throw error;
      return { error: OFFLINE_MESSAGE, content: String(formData.get("content") ?? "") };
    }
  }, null);

  // After success the form starts empty again (new key); after an error it keeps the text.
  const value = state?.ok ? (onDone ? initial : "") : (state?.content ?? initial);
  const id = useId();

  return (
    <form action={formAction} className="space-y-2" key={state?.sentAt ?? "start"} noValidate>
      <Label htmlFor={id} className={onCancel ? "sr-only" : undefined}>{label}</Label>
      <Textarea id={id} name="content" defaultValue={value} rows={3} maxLength={COMMENT_MAX} required
        aria-invalid={!!state?.error} placeholder="Share your opinion or suggest an improvement…" />
      {state?.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={pending}>{pending ? "Sending…" : submitLabel}</Button>
        {onCancel && (
          <Button type="button" size="sm" variant="ghost" onClick={onCancel}>Cancel</Button>
        )}
      </div>
    </form>
  );
}

/** The "add a comment" form for a given idea. */
export function NewCommentForm({ ideaId }: { ideaId: number }) {
  return <CommentForm action={addCommentAction.bind(null, ideaId)} submitLabel="Post comment" label="Add a comment" />;
}
