"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { OFFLINE_MESSAGE } from "@/lib/network";

export function LogOutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function logOut() {
    if (!navigator.onLine) return window.alert(OFFLINE_MESSAGE);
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
