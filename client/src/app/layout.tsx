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
import { portfolioDataService } from "@/Services/PortfolioDataService";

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

export async function generateMetadata(): Promise<Metadata> {
  const { profile, techStack } = await portfolioDataService.getBundle();
  const titleDefault = `${profile.fullName} — ${profile.role}`;
  const description = profile.aboutShortBio || SEO_DEFAULTS.description;
  const dynamicKeywords = Array.from(
    new Set([
      ...SEO_DEFAULTS.keywords,
      ...techStack.flatMap((group) => group.items).slice(0, 14),
    ])
  );

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: titleDefault,
      template: `%s — ${profile.fullName}`,
    },
    description,
    keywords: dynamicKeywords,
    authors: [{ name: profile.fullName, url: SITE_URL }],
    creator: profile.fullName,
    publisher: profile.fullName,
    alternates: {
      canonical: "/",
    },
    icons: {
      icon: [{ url: "/icons/home.png?v=2", type: "image/png" }],
      shortcut: ["/icons/home.png?v=2"],
      apple: [
        { url: "/icons/home.png?v=2", sizes: "180x180", type: "image/png" },
      ],
    },
    openGraph: {
      type: "website",
      locale: SEO_DEFAULTS.locale,
      url: SITE_URL,
      siteName: profile.fullName,
      title: titleDefault,
      description,
      images: [
        {
          url: "/og/home.png",
          width: 1200,
          height: 630,
          alt: `${profile.fullName} — ${profile.role} portfolio`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: titleDefault,
      description,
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
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { profile, socials, techStack } =
    await portfolioDataService.getBundle();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${SITE_URL}/#person`,
        name: profile.fullName,
        url: SITE_URL,
        email: `mailto:${profile.email}`,
        jobTitle: profile.role,
        description: profile.aboutShortBio || SEO_DEFAULTS.description,
        image: profile.portrait.src,
        knowsAbout: techStack.flatMap((g) => g.items).slice(0, 18),
        sameAs: socials.map((link) => link.url),
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: profile.fullName,
        description: profile.aboutShortBio || SEO_DEFAULTS.description,
        publisher: { "@id": `${SITE_URL}/#person` },
        inLanguage: "en-US",
      },
    ],
  };

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${libreCaslonDisplay.variable} ${libreCaslonText.variable} ${ibmPlexMono.variable}`}
    >
      <body suppressHydrationWarning className="flex min-h-screen flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <ImageShield />
        <AnalyticsTracker />
        <MotionProvider>
          <Header />
          <main className="w-full flex-1 overflow-x-clip">
            <PageTransition>{children}</PageTransition>
          </main>
          <Footer />
        </MotionProvider>
      </body>
    </html>
  );
}
