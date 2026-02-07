import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { GeistPixelSquare } from "geist/font/pixel";
import { Providers } from "./providers";
import { Navbar } from "@/components/layout/navbar";
import { CommandPalette } from "@/components/shared/command-palette";
import { Toaster } from "@/components/ui/toaster";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "BrowserForge - Privacy-First In-Browser Tools",
    template: "%s | BrowserForge",
  },
  description:
    "250+ privacy-first tools that run entirely in your browser. No servers, no uploads. Hashing, encoding, PDF, image, AI tools and more.",
  keywords: [
    "browser tools",
    "privacy",
    "hash",
    "encryption",
    "PDF",
    "image",
    "AI",
    "developer tools",
  ],
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "white" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0f" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`min-h-screen bg-background antialiased ${GeistSans.variable} ${GeistMono.variable} ${GeistPixelSquare.variable}`}>
        <Providers>
          <div className="flex flex-col min-h-screen">
            <Navbar />
            <main className="flex-1">
              <div className="mx-auto max-w-7xl px-4 py-6 md:px-6 lg:px-8">
                {children}
              </div>
            </main>
          </div>
          <CommandPalette />
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
