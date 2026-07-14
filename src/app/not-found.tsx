import Link from "next/link";

export default function NotFound() {
  return <main className="error-page"><div><span>Page not found</span><h1>Let’s get you back to the guide.</h1><p>The page you requested isn’t part of this family guide.</p><Link href="/">Return home</Link></div></main>;
}
