import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  metadataBase: new URL("https://erboard.pages.dev"),
  title: {
    default: "ERBoard",
    template: "%s · ERBoard Docs",
  },
  description:
    "Run evidence-grounded repository audits, CI/CD quality gates, and 18-dimension engineering craft reviews locally or in CI.",
  icons: {
    icon: "/favicon.svg",
  },
  openGraph: {
    title: "ERBoard — Engineering Review Board",
    description:
      "Evidence-grounded, multi-agent engineering reviews locally or in CI.",
    url: "https://erboard.pages.dev",
    siteName: "ERBoard",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1">{children}</div>
      </body>
    </html>
  );
}
