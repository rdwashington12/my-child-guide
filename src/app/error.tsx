"use client";

import { useEffect } from "react";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return <main className="error-page"><div><span>Something didn’t load</span><h1>Your guide is still safe.</h1><p>Try the page again. If the issue continues, return to Today and your saved demo information will remain on this device.</p><button onClick={reset}>Try again</button></div></main>;
}
