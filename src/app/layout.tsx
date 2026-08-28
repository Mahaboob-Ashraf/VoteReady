import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VoteReady — Is your family vote-ready?",
  description:
    "A synthetic-data household guide for old-record matching, SIR notices, and hearing preparation.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
