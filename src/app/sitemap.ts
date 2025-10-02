import type { MetadataRoute } from "next"
import { cfg } from "@/lib/config"

export default function sitemap(): MetadataRoute.Sitemap {
  const base = cfg.site.url.replace(/\/$/, "")
  const now = new Date().toISOString()

  const pages: MetadataRoute.Sitemap = [
    { url: `${base}/`,                 lastModified: now, changeFrequency: "weekly",  priority: 1.0 },
    { url: `${base}/rules`,           lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/whitelist`,        lastModified: now, changeFrequency: "weekly",  priority: 0.9 },
    { url: `${base}/changelog`,        lastModified: now, changeFrequency: "weekly",  priority: 0.8 },
    // { url: `${base}/staff`,            lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    // { url: `${base}/faq`,              lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    // { url: `${base}/partenaires`,      lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    // { url: `${base}/support`,          lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    // { url: `${base}/discord`,          lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    // { url: `${base}/mentions-legales`, lastModified: now, changeFrequency: "yearly",  priority: 0.3 },
    // { url: `${base}/conditions`,       lastModified: now, changeFrequency: "yearly",  priority: 0.3 },
  ]

  return pages
}
