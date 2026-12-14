"use client";

// Shows a banner while the browser has no internet connection.
// useSyncExternalStore lets React listen to the browser's "online"/"offline" events.

import { useSyncExternalStore } from "react";
import { WifiOff } from "lucide-react";

function subscribe(onChange: () => void) {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
}

export function OfflineBanner() {
  const online = useSyncExternalStore(
    subscribe,
    () => navigator.onLine, // in the browser
    () => true, // on the server: assume online
  );

  if (online) return null;
  return (
    <div role="status" className="sticky top-14 z-10 flex items-center justify-center gap-2 bg-amber-100 px-4 py-2 text-sm text-amber-950">
      <WifiOff className="size-4" aria-hidden />
      You&apos;re offline. You can keep reading; changes will need a connection.
    </div>
  );
}
