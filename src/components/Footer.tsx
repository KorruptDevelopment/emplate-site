"use client"

import Link from "next/link"
import { cfg } from "@/lib/config"
import { Heart } from "lucide-react"
import { SiX, SiYoutube, SiDiscord, SiInstagram, SiTiktok } from "react-icons/si"
import { useTranslation } from "react-i18next"

export default function Footer() {
  const { t } = useTranslation()

  const xUrl = (cfg as any)?.links?.x ?? (cfg as any)?.links?.twitter
  const youtubeUrl = (cfg as any)?.links?.youtube
  const discordUrl = (cfg as any)?.links?.discord
  const instagramUrl = (cfg as any)?.links?.instagram
  const tiktokUrl = (cfg as any)?.links?.tiktok

  const baseBtn =
    "p-2 glass glass-hover rounded-lg border border-white/10 hover:border-white/20 transition inline-flex items-center justify-center"

  return (
    <footer className="border-t border-white/10 py-12">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-4 gap-8">
          {/* Col 1 - About */}
          <div>
            <h3 className="text-xl font-bold text-gradient mb-4">{cfg.site.name}</h3>
            <p className="text-gray-400 text-sm">
              {t("footer.about")}
            </p>
          </div>

          {/* Col 2 - Navigation */}
          <div>
            <h4 className="font-semibold mb-4">{t("footer.navigation")}</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link href="/" className="hover:text-purple-400">{t("nav.home")}</Link></li>
              <li><Link href="/whitelist" className="hover:text-purple-400">{t("nav.whitelist")}</Link></li>
              <li><Link href="/rules" className="hover:text-purple-400">{t("nav.rules")}</Link></li>
              <li><Link href="/changelog" className="hover:text-purple-400">{t("nav.changelog")}</Link></li>
            </ul>
          </div>

          {/* Col 3 - Community */}
          <div>
            <h4 className="font-semibold mb-4">{t("footer.community")}</h4>
            <div className="flex gap-3">
              {discordUrl && (
                <a href={discordUrl} target="_blank" rel="noreferrer" className={`${baseBtn} text-[#5865F2]`} aria-label="Discord" title="Discord">
                  <SiDiscord size={20} />
                </a>
              )}
              {xUrl && (
                <a href={xUrl} target="_blank" rel="noreferrer" className={`${baseBtn} text-white`} aria-label="X (Twitter)" title="X (Twitter)">
                  <SiX size={20} />
                </a>
              )}
              {youtubeUrl && (
                <a href={youtubeUrl} target="_blank" rel="noreferrer" className={`${baseBtn} text-[#FF0000]`} aria-label="YouTube" title="YouTube">
                  <SiYoutube size={20} />
                </a>
              )}
              {instagramUrl && (
                <a href={instagramUrl} target="_blank" rel="noreferrer" className={`${baseBtn} text-[#E4405F]`} aria-label="Instagram" title="Instagram">
                  <SiInstagram size={20} />
                </a>
              )}
              {tiktokUrl && (
                <a href={tiktokUrl} target="_blank" rel="noreferrer" className={`${baseBtn} text-white`} aria-label="TikTok" title="TikTok">
                  <SiTiktok size={20} />
                </a>
              )}
            </div>
          </div>

          {/* Col 4 - Server */}
          <div>
            <h4 className="font-semibold mb-4">{t("footer.server")}</h4>
            <p className="text-sm text-gray-400">
              {t("footer.ip")}: {cfg.server.ip}:{cfg.server.port}
              <br />
              {t("footer.slots")}: {cfg.server.slots}
              <br />
              {t("footer.map")}: {cfg.server.map}
            </p>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-12 pt-8 border-t border-white/10 text-center text-sm text-gray-400">
          <p>
            © {new Date().getFullYear()} {cfg.site.name}. {t("footer.madeWith")}{" "}
            <Heart className="inline w-4 h-4 text-red-500" />{" "}
            <a
              href="https://elurym.fr/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-white transition-colors"
            >
              {t("footer.byCommunity")}
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
