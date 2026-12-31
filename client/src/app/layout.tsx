import type { Metadata, Viewport } from "next";
import {
  IBM_Plex_Mono,
  Libre_Caslon_Display,
  Libre_Caslon_Text,
} from "next/font/google";
import "./index.css";
import { Footer } from "@/UI/Layout/Footer";
import { Header } from "@/UI/Layout/Header";
import { ImageShield } from "@/UI/Layout/ImageShield";
import { MotionProvider } from "@/UI/Motion/MotionProvider";
import { PageTransition } from "@/UI/Motion/EditorialMotion";
import { AnalyticsTracker } from "@/UI/Analytics/AnalyticsTracker";
import {
  GOOGLE_SITE_VERIFICATION,
  SEO_DEFAULTS,
  SITE_URL,
} from "@/Config/Site";
import { SITE_PROFILE, SOCIAL_LINKS } from "@/Data";

const libreCaslonDisplay = Libre_Caslon_Display({
  subsets: ["latin"],
  weight: "400",
  variable: "--display",
  display: "swap",
});

const libreCaslonText = Libre_Caslon_Text({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--serif",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  variable: "--mono",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: SEO_DEFAULTS.themeColor,
  colorScheme: "light",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SEO_DEFAULTS.titleDefault,
    template: SEO_DEFAULTS.titleTemplate,
  },
  description: SEO_DEFAULTS.description,
  keywords: [...SEO_DEFAULTS.keywords],
  authors: [{ name: SITE_PROFILE.fullName, url: SITE_URL }],
  creator: SITE_PROFILE.fullName,
  publisher: SITE_PROFILE.fullName,
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    locale: SEO_DEFAULTS.locale,
    url: SITE_URL,
    siteName: SEO_DEFAULTS.siteName,
    title: SEO_DEFAULTS.titleDefault,
    description: SEO_DEFAULTS.description,
    images: [
      {
        url: "/og/home.png",
        width: 1200,
        height: 630,
        alt: "Jhon Ladines — Agentic AI Developer & Full Stack Developer portfolio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SEO_DEFAULTS.titleDefault,
    description: SEO_DEFAULTS.description,
    images: ["/og/home.png"],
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
  ...(GOOGLE_SITE_VERIFICATION
    ? { verification: { google: GOOGLE_SITE_VERIFICATION } }
    : {}),
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: SITE_PROFILE.fullName,
      url: SITE_URL,
      email: `mailto:${SITE_PROFILE.email}`,
      jobTitle: "Agentic AI Developer & Full Stack Developer",
      description: SEO_DEFAULTS.description,
      image: SITE_PROFILE.portrait.src,
      sameAs: SOCIAL_LINKS.map((link) => link.url),
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SEO_DEFAULTS.siteName,
      description: SEO_DEFAULTS.description,
      publisher: { "@id": `${SITE_URL}/#person` },
      inLanguage: "en-US",
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${libreCaslonDisplay.variable} ${libreCaslonText.variable} ${ibmPlexMono.variable}`}
    >
      <body suppressHydrationWarning>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
        />
        <ImageShield />
        <AnalyticsTracker />
        <MotionProvider>
          <Header />
          <main className="w-full overflow-x-clip">
            <PageTransition>{children}</PageTransition>
          </main>
          <Footer />
        </MotionProvider>
      </body>
    </html>
  );
}
