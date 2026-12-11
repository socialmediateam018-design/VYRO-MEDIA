import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { getSiteData, siteUrl } from "@/lib/data";
import "./globals.css";

// Self-hosted fonts (SIL Open Font License) — no external font requests
const syne = localFont({ src: "../fonts/syne-latin-wght-normal.woff2", variable: "--font-syne", weight: "400 800", display: "swap" });
const inter = localFont({ src: "../fonts/inter-latin-wght-normal.woff2", variable: "--font-inter", weight: "100 900", display: "swap" });
const instrument = localFont({
  src: [
    { path: "../fonts/instrument-serif-latin-400-italic.woff2", weight: "400", style: "italic" },
    { path: "../fonts/instrument-serif-latin-400-normal.woff2", weight: "400", style: "normal" },
  ],
  variable: "--font-instrument",
  display: "swap",
});
const jetbrains = localFont({ src: "../fonts/jetbrains-mono-latin-wght-normal.woff2", variable: "--font-jetbrains", weight: "100 800", display: "swap" });

const DEFAULT_TITLE = "VYRO MEDIA | Digital Marketing & Brand Growth Agency";
const DEFAULT_DESC =
  "VYRO MEDIA helps businesses grow with social media management, Instagram marketing, Meta advertising, influencer marketing, AI automation, content creation, branding, SEO and lead generation.";

export async function generateMetadata(): Promise<Metadata> {
  const { content } = await getSiteData();
  const title = content.seo_title || DEFAULT_TITLE;
  const description = content.seo_description || DEFAULT_DESC;
  const url = siteUrl();
  return {
    metadataBase: new URL(url),
    title: { default: title, template: "%s | VYRO MEDIA" },
    description,
    applicationName: "VYRO MEDIA",
    keywords: [
      "digital marketing agency",
      "social media management",
      "Instagram marketing",
      "Meta ads",
      "influencer marketing",
      "AI automation",
      "SEO",
      "lead generation",
      "branding",
      "Hyderabad",
    ],
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      url,
      siteName: "VYRO MEDIA",
      title,
      description,
      locale: "en_IN",
    },
    twitter: { card: "summary_large_image", title, description },
    robots: { index: true, follow: true },
  };
}

export const viewport: Viewport = {
  themeColor: "#0A0A0A",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${syne.variable} ${inter.variable} ${instrument.variable} ${jetbrains.variable} antialiased`}
    >
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
