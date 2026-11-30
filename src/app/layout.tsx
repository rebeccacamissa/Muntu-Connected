import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { PrefsProvider, PREFS_BOOT_SCRIPT } from "@/components/prefs/PrefsProvider";
import { Header } from "@/components/layout/Header";
import { ToastProvider } from "@/components/fx/Toast";
import { MagneticLayer, RippleLayer } from "@/components/fx/Motion";

const body = Plus_Jakarta_Sans({ variable: "--font-body", subsets: ["latin", "latin-ext"], display: "swap" });
const display = Cormorant_Garamond({ variable: "--font-display-face", subsets: ["latin", "latin-ext"], weight: ["400", "500", "600", "700"], display: "swap" });

export const metadata: Metadata = {
  title: { default: "Muntu Connect", template: "%s | Muntu Connect" },
  description: "Muntu Connect is Cape Town's community directory for informal solopreneurs and mainstream businesses.",
  applicationName: "Muntu Connect",
  openGraph: {
    type: "website",
    locale: "en_ZA",
    siteName: "Muntu Connect",
    title: "Muntu Connect",
    description: "Cape Town's community directory for local solopreneurs and businesses.",
  },
  twitter: { card: "summary", title: "Muntu Connect", description: "Cape Town's community directory for local solopreneurs and businesses." },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [{ media: "(prefers-color-scheme: dark)", color: "#21170f" }, { color: "#f3e9d7" }],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-ZA" className={`${body.variable} ${display.variable} h-full`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: PREFS_BOOT_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-raised focus:px-3 focus:py-2">
          Skip to content
        </a>
        <PrefsProvider>
          <ToastProvider>
          <RippleLayer />
          <MagneticLayer />
          <Suspense fallback={<div className="h-[76px] sm:h-[92px]" aria-hidden />}>
            <Header />
          </Suspense>
          <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 pb-16 pt-6 sm:pt-10">
            {children}
          </main>
          <footer className="relative overflow-hidden border-t border-line pb-28 pt-8 text-center text-xs text-ink-soft md:pb-8">
            <div className="pattern-kente absolute inset-x-0 top-0 h-2 opacity-60" data-division="craft" aria-hidden />
            <p className="font-display text-base font-extrabold text-gradient">Umntu ngumntu ngabantu</p>
            <p className="mt-1">Muntu Connect · Cape Town</p>
          </footer>
          </ToastProvider>
        </PrefsProvider>
      </body>
    </html>
  );
}
