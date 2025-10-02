import type { MetadataRoute } from "next"
import { cfg } from "@/lib/config"

export default function robots(): MetadataRoute.Robots {
  const base = cfg.site.url.replace(/\/$/, "")
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/"] },
    sitemap: `${base}/sitemap.xml`,
    host: base,
  }
}
