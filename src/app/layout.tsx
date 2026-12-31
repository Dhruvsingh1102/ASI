import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ASI — Autonomous Secure Intelligence",
  description: "Polsia-style autonomous execution wrapped inside Matters.AI-style runtime security guardrails.",
};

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
