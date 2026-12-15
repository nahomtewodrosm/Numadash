import type { Metadata, Viewport } from "next";
import { Anton, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { Providers } from "@/components/providers";
import { site } from "@/lib/site";
import "./globals.css";

const anton = Anton({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-anton",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-space-grotesk",
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jetbrains-mono",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "Habesha Iron Fitness — Gym Equipment Manufacture",
    template: "%s · Habesha Iron Fitness",
  },
  description: site.description,
  applicationName: site.name,
  category: "shopping",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  keywords: [
    "gym equipment Ethiopia",
    "Habesha Iron Fitness",
    "fitness equipment Addis Ababa",
    "power rack",
    "dumbbells",
    "cable crossover",
    "commercial treadmill",
  ],
  authors: [{ name: "Habesha Iron Fitness" }],
  openGraph: {
    title: "Habesha Iron Fitness — Built in Addis. Built to last.",
    description: site.description,
    type: "website",
    siteName: site.name,
    url: site.url,
    locale: "en_US",
    images: [
      {
        url: "/icon.svg",
        width: 512,
        height: 512,
        alt: "Habesha Iron Fitness",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Habesha Iron Fitness",
    description: site.description,
    images: ["/icon.svg"],
  },
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#050505",
  colorScheme: "dark",
};

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: site.name,
  description: site.description,
  url: site.url,
  telephone: site.phone,
  address: {
    "@type": "PostalAddress",
    streetAddress: site.address,
    addressLocality: "Addis Ababa",
    addressCountry: "ET",
  },
  areaServed: "Ethiopia",
  sameAs: [site.telegram, site.tiktok],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${anton.variable} ${spaceGrotesk.variable} ${jetBrainsMono.variable}`}
    >
      <body className="min-h-screen bg-paper font-sans text-ink antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <Providers>
          <a
            href="#main-content"
            className="sr-only z-[100] rounded-full bg-acid px-4 py-2 text-sm font-semibold text-acid-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
          >
            Skip to content
          </a>
          {children}
        </Providers>
        <div className="film-grain" aria-hidden="true" />
        <div className="scanlines" aria-hidden="true" />
        <div className="vignette" aria-hidden="true" />
      </body>
    </html>
  );
}
