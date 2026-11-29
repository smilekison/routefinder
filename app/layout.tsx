import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
 title: { default: "RouteFinder — Smarter flight routes", template: "%s | RouteFinder" },
 description: "Discover flight routes, compare total journey costs and understand connection risks before booking.",
 applicationName: "RouteFinder",
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
 return <html lang="en"><body>{children}</body></html>;
}
