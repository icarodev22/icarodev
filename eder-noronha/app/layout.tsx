import type { Metadata, Viewport } from "next";
import "@/lib/fonts";
import "./globals.css";
import { media } from "@/lib/media";

export const metadata: Metadata = {
  title: "Eder Noronha — Daylight Experience",
  description: "DJ Eder Noronha. Daylight Experience: música, verão e mar. A regra é sentir de verdade.",
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }, { url: "/favicon-32.png", sizes: "32x32" }],
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    title: "Eder Noronha — Daylight Experience",
    description: "A regra é sentir de verdade.",
    images: [{ url: "/img/og.jpg", width: 1200, height: 630 }],
    locale: "pt_BR",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#1749BD",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <link
          rel="preload"
          as="image"
          type="image/webp"
          imageSrcSet={media.heroBoat.srcSet}
          imageSizes="(orientation: portrait) 125vh, 100vw"
          fetchPriority="high"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
