"use client"

import { useEffect } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import { Bug, RotateCcw } from "lucide-react"
import Reveal from "@/components/Reveal"
import { useTranslation } from "react-i18next"

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  const { t } = useTranslation()

  useEffect(() => {
    console.error("[Azura City] Route error:", error)
  }, [error])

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
            <div className="p-3 rounded-xl bg-amber-500/15 mb-4">
              <Bug className="w-10 h-10 text-amber-400" />
            </div>

            <h1 className="text-3xl font-extrabold mb-2">
              <span className="text-gradient">{t("error.title")}</span>
            </h1>

            <p className="text-gray-400 mb-6">
              {t("error.subtitle")}
            </p>

            <div className="flex flex-wrap justify-center gap-3">
              <button
                onClick={reset}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white transition"
                aria-label={t("error.actions.retry")}
              >
                <RotateCcw className="w-4 h-4" />
                {t("error.actions.retry")}
              </button>

              <Link
                href="/"
                className="px-5 py-2.5 rounded-xl bg-fuchsia-600 hover:bg-fuchsia-700 text-white transition"
                aria-label={t("error.actions.home")}
              >
                {t("error.actions.home")}
              </Link>

              <Link
                href="/support"
                className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 transition"
                aria-label={t("error.actions.support")}
              >
                {t("error.actions.support")}
              </Link>
            </div>

            <details className="mt-5 w-full text-left text-xs text-gray-500 bg-black/20 rounded-lg p-3 border border-white/5">
              <summary className="cursor-pointer select-none opacity-80 hover:opacity-100">
                {t("error.details")}
              </summary>
              <pre className="mt-2 whitespace-pre-wrap break-words">
                {error?.message || t("error.unknown")}
              </pre>
            </details>
          </div>
        </motion.div>
      </Reveal>
    </div>
  )
}
