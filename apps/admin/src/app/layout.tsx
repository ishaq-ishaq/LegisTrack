import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Katsina LegisTrack Admin",
  description: "Administrative console for Katsina LegisTrack.",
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
        <link rel="preload" href="/ktsha.png" as="image" />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
