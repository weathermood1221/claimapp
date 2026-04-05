import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import AppShell from "@/components/layout/AppShell";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ClaimApp - Receipt & Expense Claims",
  description: "Record receipts and manage expense claims",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "ClaimApp",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#FF7A93",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} h-full`}>
      <head>
        <link rel="apple-touch-icon" href="/icons/icon-192.svg" />
        <link rel="manifest" href="/manifest.json" />
      </head>
      <body className="min-h-full bg-pink-50 text-warm-700 antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
