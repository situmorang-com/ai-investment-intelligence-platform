import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SearchPalette } from "@/components/SearchPalette";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "IDX Intelligence — Indonesian stock market dashboard",
  description: "Free Indonesian stock market dashboard: live IHSG, LQ45 screener, Lo Kheng Hong scorecard, portfolio P&L, peer comparison, analyst targets, Indonesian news.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <SearchPalette />
      </body>
    </html>
  );
}
