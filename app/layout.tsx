import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "RouteFinder — Smarter flight routes",
  description: "Compare complete flight journeys, self-transfers, baggage and ground transport."
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
