// Network problems (F9). When a form is sent while the connection is down,
// the request fails in the browser. Without this, React would show the error
// page and the user would lose what they typed. Instead, we keep the form
// on screen with its text and a clear message.

export const OFFLINE_MESSAGE = "You seem to be offline. Your text is safe: try again when you're back online.";

/** True for "the request never reached the server" (offline, server unreachable). */
export function isNetworkError(error: unknown): boolean {
  if (typeof navigator !== "undefined" && !navigator.onLine) return true;
  // fetch() reports network failures as a TypeError ("Failed to fetch")
  return error instanceof TypeError;
}

/**
 * Wraps a Server Action used with useActionState. On a network failure it
 * returns `onOffline(formData)` (an error state that keeps the typed values)
 * instead of crashing the page. Any other error is passed on unchanged.
 */
export function withOfflineGuard<S>(
  action: (state: S, formData: FormData) => Promise<S>,
  onOffline: (formData: FormData) => S,
) {
  return async (state: S, formData: FormData): Promise<S> => {
    try {
      return await action(state, formData);
    } catch (error) {
      if (isNetworkError(error)) return onOffline(formData);
      throw error;
    }
  };
}

/** Reads text fields from a form, to put them back after a failure. */
export function formValues<K extends string>(formData: FormData, keys: readonly K[]): Record<K, string> {
  return Object.fromEntries(keys.map((k) => [k, String(formData.get(k) ?? "")])) as Record<K, string>;
}
