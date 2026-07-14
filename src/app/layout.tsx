import type { Metadata } from "next";
import { headers } from "next/headers";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const headerStore = await headers();
  const host = headerStore.get("x-forwarded-host") ?? headerStore.get("host") ?? "localhost:3000";
  const protocol = headerStore.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const metadataBase = new URL(`${protocol}://${host}`);
  return {
    metadataBase,
    title: "My Child Guide · Family support, made clearer",
    description: "A calm, parent-first companion for understanding what supports your child and keeping caregivers consistent.",
    applicationName: "My Child Guide",
    formatDetection: { telephone: false },
    appleWebApp: { capable: true, statusBarStyle: "default", title: "My Child Guide" },
    openGraph: {
      type: "website",
      title: "My Child Guide",
      description: "Understand what helps. Keep care consistent.",
      images: [{ url: "/og.png", width: 1200, height: 630, alt: "My Child Guide — Understand what helps. Keep care consistent." }],
    },
    twitter: { card: "summary_large_image", title: "My Child Guide", description: "Understand what helps. Keep care consistent.", images: ["/og.png"] },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
