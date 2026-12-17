import Link from "next/link";
import { LogOutButton } from "@/components/auth/log-out-button";
import { Avatar } from "@/components/avatar";
import { buttonVariants } from "@/components/ui/button";
import { countPending } from "@/server/ideas/admin-service";
import { getSession } from "@/server/session";

/** Right side of the header: "Log in / Sign up" for visitors, the username for members. */
export async function UserNav() {
  const session = await getSession();

  if (!session) {
    return (
      <div className="flex items-center gap-2">
        <Link href="/login" className={buttonVariants({ variant: "ghost", size: "sm" })}>
          Log in
        </Link>
        <Link href="/signup" className={buttonVariants({ size: "sm" })}>
          Sign up
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Link href="/my-ideas" className={buttonVariants({ variant: "ghost", size: "sm" })}>
        My ideas
      </Link>
      <Link href="/ideas/new" className={buttonVariants({ size: "sm" })}>
        Propose
      </Link>
      <Link href="/profile" className="flex items-center gap-2 rounded-full text-sm font-medium hover:underline"
        aria-label={`My profile (@${session.user.username})`}>
        <Avatar url={session.user.image ?? null} name={session.user.name} />
        <span className="hidden sm:inline">@{session.user.username}</span>
      </Link>
      {session.user.role === "ADMIN" && <AdminLink />}
      <LogOutButton />
    </div>
  );
}

/** Admin button with the number of ideas waiting for review, so it is hard to miss. */
async function AdminLink() {
  const pending = await countPending();
  return (
    <Link href="/admin" className={buttonVariants({ variant: "outline", size: "sm", className: "border-primary/40 text-primary" })}>
      Admin
      {pending > 0 && (
        <span className="rounded-full bg-primary px-1.5 text-xs font-bold text-primary-foreground">
          {pending}
          <span className="sr-only"> waiting for review</span>
        </span>
      )}
    </Link>
  );
}
