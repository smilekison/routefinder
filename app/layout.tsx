import type { Metadata, Viewport } from "next";
import "./globals.css";

const siteName = "RouteFinder";
const siteDescription =
  "Discover flight routes, compare total journey costs and understand connection risks before booking.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://routefinder.app"),
  title: {
    default: "RouteFinder — Smarter flight routes",
    template: "%s | RouteFinder",
  },
  description: siteDescription,
  applicationName: siteName,
  category: "travel",
  keywords: [
    "flight search",
    "flight route planner",
    "cheap flights",
    "multi-city flights",
    "flight connections",
    "airport alternatives",
    "travel budget planner",
    "day-by-day itinerary planner",
    "travel activities and experiences",
  ],
  openGraph: {
    type: "website",
    siteName,
    title: "RouteFinder — Smarter flight routes",
    description: siteDescription,
  },
  twitter: {
    card: "summary",
    title: "RouteFinder — Smarter flight routes",
    description: siteDescription,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f6f8fc",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
