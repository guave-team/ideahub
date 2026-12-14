"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

export function LogOutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function logOut() {
    setPending(true);
    await authClient.signOut(); // deletes the session row and the cookie
    router.push("/");
    router.refresh();
  }

  return (
    <Button variant="outline" size="sm" onClick={logOut} disabled={pending}>
      {pending ? "Logging out…" : "Log out"}
    </Button>
  );
}
