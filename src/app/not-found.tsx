"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { SearchX } from "lucide-react"
import Reveal from "@/components/Reveal"
import { useTranslation } from "react-i18next"

export default function NotFound() {
  const { t } = useTranslation()

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <Reveal delay={0.03} className="w-full max-w-2xl">
        <motion.div
          initial={{ scale: 0.98, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="glass rounded-2xl p-8 border border-white/10 shadow-xl text-center"
        >
          <div className="flex flex-col items-center">
            <div className="p-3 rounded-xl bg-fuchsia-500/15 mb-4">
              <SearchX className="w-10 h-10 text-fuchsia-400" />
            </div>

            <h1 className="text-4xl font-extrabold mb-2">
              <span className="text-gradient">{t("notfound.title")}</span>
            </h1>

            <p className="text-gray-400 mb-6">
              {t("notfound.description")}
            </p>

            <div className="flex flex-wrap justify-center gap-3">
              <Link
                href="/"
                className="px-5 py-2.5 rounded-xl bg-fuchsia-600 hover:bg-fuchsia-700 text-white transition"
              >
                {t("notfound.backHome")}
              </Link>
            </div>
          </div>
        </motion.div>
      </Reveal>
    </div>
  )
}
