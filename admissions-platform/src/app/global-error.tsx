"use client";

/** Last-resort screen if the layout itself fails. Deliberately plain: no styles or fonts are available here. */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", background: "#090c11", color: "#efe9dd", margin: 0, padding: "15vh 8vw" }}>
        <h1 style={{ fontSize: "2.5rem", margin: 0 }}>Something went wrong.</h1>
        <p style={{ maxWidth: "34rem", lineHeight: 1.6 }}>The page couldn&apos;t load. This is our fault, not yours. Please try again.</p>
        <button type="button" onClick={retry} style={{ minHeight: 44, padding: "0 20px", borderRadius: 2, border: 0, background: "#efe9dd", color: "#090c11", fontWeight: 650, fontSize: "1rem", cursor: "pointer" }}>
          Try again
        </button>
      </body>
    </html>
  );
}
