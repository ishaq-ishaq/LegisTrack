import type { Metadata } from "next";
import { I18nProvider } from "@/lib/i18n";
import { PerformanceWarmup } from "@/components/performance-warmup";
import "./globals.css";

export const metadata: Metadata = {
  title: "Katsina LegisTrack",
  description: "Legislative intelligence and tracking platform for the Katsina State House of Assembly.",
  icons: {
    icon: [{ url: "/favicon.png", type: "image/png" }],
    apple: [{ url: "/apple-touch-icon.png", type: "image/png" }]
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preload" href="/fonts/rP2Hp2ywxg089UriCZOIHTWEBlw.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/ktsha.webp" as="image" type="image/webp" />
        <link rel="preload" href="/house.webp" as="image" type="image/webp" />
      </head>
      <body suppressHydrationWarning>
        <I18nProvider>
          {children}
          <PerformanceWarmup />
        </I18nProvider>
      </body>
    </html>
  );
}
