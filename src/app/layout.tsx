import type { Metadata } from "next";
import Script from "next/script";
import { ColorModeScript } from "@chakra-ui/react";
import { Providers } from "./providers";
import { SkipToContent } from "@/components/SkipToContent";
import { PreventArtworkDrag } from "@/components/PreventArtworkDrag";
import {
  PUBLIC_PROFILE_URLS,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
} from "@/lib/siteIdentity";

const GA_MEASUREMENT_ID = "G-C74KV5XNVN";

const DEFAULT_OG_IMAGE =
  "/api/og?title=Branon%20Eusebio&subtitle=Design%20Engineer%20building%20%40%20GitHub&path=%2F";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_NAME,
  description: SITE_DESCRIPTION,
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-16.png", type: "image/png", sizes: "16x16" },
      { url: "/icons/cartridges/yellow.png", type: "image/png", sizes: "32x32" },
      { url: "/favicon-192.png", type: "image/png", sizes: "192x192" },
    ],
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: SITE_NAME,
    type: "website",
    images: [
      { url: DEFAULT_OG_IMAGE, width: 1200, height: 630, alt: SITE_NAME },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE],
  },
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: SITE_NAME,
  url: SITE_URL,
  description: SITE_DESCRIPTION,
  sameAs: PUBLIC_PROFILE_URLS,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      suppressHydrationWarning
      lang="en"
      style={{
        padding: "0",
        margin: "0",
        overflowX: "hidden",
        // Reserves a constant gutter for the vertical scrollbar (rather
        // than only showing it on pages tall enough to scroll) so
        // navigating between a long page and a short one doesn't shift
        // the whole layout horizontally as the scrollbar appears/disappears.
        scrollbarGutter: "stable",
        scrollBehavior: "smooth",
        background: "var(--chakra-colors-brand-bg, #EEE6D3)",
      }}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <link
          rel="stylesheet"
          href="https://unpkg.com/dracula-prism/dist/css/dracula-prism.css"
        ></link>
        {/* The boot intro's console illustration is the very first thing
            visitors see on "/" — preloading it here (rather than letting the
            <img> in PowerOnScene discover it after hydration) closes most of
            the gap where the cartridge picker is visible before the console
            art has rendered in. */}
        <link
          rel="preload"
          as="image"
          href="/boot-intro/console-shell.svg"
          type="image/svg+xml"
        ></link>
      </head>
      <body suppressHydrationWarning style={{ margin: 0, padding: 0 }}>
        <ColorModeScript initialColorMode="system" storageKey="chakra-ui-color-mode" />
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GA_MEASUREMENT_ID}');
          `}
        </Script>
        <Providers>
          <SkipToContent />
          <PreventArtworkDrag />
          {children}
        </Providers>
      </body>
    </html>
  );
}
