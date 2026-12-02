import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { AppHeader } from "@/components/layout/app-header";
import { ServiceWorker } from "@/components/layout/service-worker";
import { SkipLink } from "@/components/layout/skip-link";
import { Providers } from "./providers";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "KYC Verify",
  description: "Verify your identity in five short steps.",
  applicationName: "KYC Verify",
  appleWebApp: { capable: true, title: "KYC Verify", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#151b1e" },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable} h-full`}>
      <body className="flex min-h-full flex-col">
        <Providers>
          <SkipLink />
          <AppHeader />
          {children}
        </Providers>
        <ServiceWorker />
      </body>
    </html>
  );
}
