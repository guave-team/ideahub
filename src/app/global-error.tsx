"use client";

// Last line of defence: shown if even the main layout fails. It replaces the
// whole page, so it brings its own <html>, <body> and simple inline styles.

export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", textAlign: "center", padding: "4rem 1rem" }}>
        <title>Something went wrong · IdeaHub</title>
        <h1 style={{ fontSize: "1.5rem" }}>Something went wrong</h1>
        <p style={{ color: "#555" }}>IdeaHub couldn&apos;t load. Please try again in a moment.</p>
        <button
          onClick={() => retry()}
          style={{ marginTop: "1rem", padding: "0.5rem 1rem", borderRadius: 8, border: "none", background: "#4f46e5", color: "white", cursor: "pointer" }}
        >
          Try again
        </button>
      </body>
    </html>
  );
}
