import Link from "next/link";
import { LogOutButton } from "@/components/auth/log-out-button";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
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
      <span className="text-sm font-medium text-foreground">@{session.user.username}</span>
      {session.user.role === "ADMIN" && <Badge variant="secondary">Admin</Badge>}
      <LogOutButton />
    </div>
  );
}
