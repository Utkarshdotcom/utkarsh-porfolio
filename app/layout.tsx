import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Caveat } from "next/font/google";
import localFont from "next/font/local";
import { contact, site } from "@/content/profile";
import "./globals.css";

// Self-hosted variable Archivo (SIL Open Font License): one file covers every
// weight (300–800) and width (62–125%), from the condensed display cuts to body text.
const archivo = localFont({
  src: "./fonts/archivo-var-latin.woff2",
  weight: "300 800",
  variable: "--f-display",
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
  adjustFontFallback: "Arial",
});
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--f-mono", display: "swap", preload: false });
const hand = Caveat({ subsets: ["latin"], weight: ["500"], variable: "--f-hand", display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: site.title,
  description: site.description,
  authors: [{ name: site.name }],
  openGraph: {
    type: "website",
    title: site.title,
    description: site.description,
    url: site.url,
    siteName: site.name,
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "A bionic hand, half halftone and half wireframe, beside the name Utkarsh Shukla" }],
  },
  twitter: { card: "summary_large_image", title: site.title, description: site.description, images: ["/og.png"] },
  icons: { icon: [{ url: "/favicon.svg", type: "image/svg+xml" }], apple: "/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  themeColor: "#EEEAE0",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} ${mono.variable} ${hand.variable}`}>
      <body>
        <script
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Person",
              name: site.name,
              url: site.url,
              jobTitle: site.role,
              address: { "@type": "PostalAddress", addressLocality: "Bengaluru", addressCountry: "IN" },
              alumniOf: "MIT World Peace University",
              sameAs: contact.links.filter((l) => l.href.startsWith("https")).map((l) => l.href),
            }),
          }}
        />
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
