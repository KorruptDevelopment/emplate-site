import type { Metadata, Viewport } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import Navigation from "@/components/Navigation"
import Footer from "@/components/Footer"
import AnimatedBg from "@/components/AnimatedBg"
import FloatingElements from "@/components/FloatingElements"
import { cfg } from "@/lib/config"
import I18nProvider from "@/components/I18nProvider"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  metadataBase: new URL(cfg.site.url),
  title: { default: cfg.site.name, template: `%s · ${cfg.site.name}` },
  description: cfg.site.description,
  keywords: [
    "roleplay","rp","gta","fivem","serveur rp","azura city",
    "règlement","whitelist","changelog","staff","discord"
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: cfg.site.url,
    siteName: cfg.site.name,
    title: cfg.site.name,
    description: cfg.site.description,
    locale: cfg.site.locale,
    images: [{ url: cfg.brand.ogDefault, width: 1200, height: 630, alt: cfg.site.name }],
  },
  twitter: {
    card: "summary_large_image",
    site: cfg.site.twitter || undefined,
    creator: cfg.site.twitter || undefined,
    title: cfg.site.name,
    description: cfg.site.description,
    images: [cfg.brand.ogDefault],
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  icons: {
    icon: [
      { url: "/favicon.ico", type: "image/x-icon" },
      { url: "/favicon-32x32.png", type: "image/png", sizes: "32x32" },
      { url: "/favicon-16x16.png", type: "image/png", sizes: "16x16" }
    ],
    apple: "/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
  category: "gaming",
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className={inter.className}>
        <I18nProvider initialLocale="fr">
          <AnimatedBg />
          <FloatingElements />
          <Navigation />
          <main className="min-h-screen">{children}</main>
          <Footer />
        </I18nProvider>
      </body>
    </html>
  )
}