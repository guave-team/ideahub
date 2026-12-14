const dateFormatter = new Intl.DateTimeFormat("en", { dateStyle: "medium" });

/** "Dec 14, 2026" */
export function formatDate(date: Date | null): string {
  return date ? dateFormatter.format(date) : "";
}

/** "1 vote", "2 votes" */
export function plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}
