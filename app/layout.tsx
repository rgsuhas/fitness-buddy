import type React from "react";
import type { Metadata, Viewport } from "next";
import { Inter as FontSans } from "next/font/google";
import { Toaster } from "sonner";
import { Providers } from "./providers";
import { DBInitializer } from "@/components/db-initializer";
import { BottomNav } from "@/components/bottom-nav";
import { DesktopNav } from "@/components/desktop-nav";

import "./globals.css";

export const metadata: Metadata = {
  title: "Fitness Buddy",
  description: "Offline workout tracker",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#09090b",
};

const fontSans = FontSans({
  subsets: ["latin"],
  variable: "--font-sans",
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`font-sans antialiased ${fontSans.variable}`}>
        <Providers>
          <DBInitializer />
          <div className="flex min-h-screen">
            <DesktopNav />
            <main className="flex-1 pb-16 md:pb-0">{children}</main>
          </div>
          <BottomNav />
          <Toaster richColors position="top-right" />
        </Providers>
      </body>
    </html>
  );
}
