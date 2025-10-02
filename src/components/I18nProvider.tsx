"use client"

import { ReactNode, useEffect, useMemo, useState } from "react"
import { I18nextProvider } from "react-i18next"
import { getI18n } from "@/i18n/config"

export default function I18nProvider({
  children,
  initialLocale = "fr",
}: {
  children: ReactNode
  initialLocale?: "fr" | "en"
}) {
  const i18n = useMemo(() => getI18n(initialLocale), [initialLocale])
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    const saved = (typeof window !== "undefined" && localStorage.getItem("lang")) as "fr" | "en" | null
    const target = saved || initialLocale

    if (i18n.language !== target) {
      i18n.changeLanguage(target)
    }

    if (typeof document !== "undefined") {
      document.documentElement.lang = target
    }

    setHydrated(true)
  }, [i18n, initialLocale])

  if (!hydrated) {
    return (
      <div suppressHydrationWarning className="opacity-0">
        {children}
      </div>
    )
  }

  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>
}
