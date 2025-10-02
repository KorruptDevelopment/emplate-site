"use client"

import i18next from "i18next"
import { initReactI18next } from "react-i18next"
import fr from "@/translations/fr.json"
import en from "@/translations/en.json"

let _i18n: typeof i18next | null = null

export function getI18n(initialLng: "fr" | "en" = "fr") {
  if (_i18n) return _i18n

  _i18n = i18next.createInstance()
  _i18n.use(initReactI18next).init({
    lng: initialLng,
    fallbackLng: "fr",
    supportedLngs: ["fr", "en"],
    resources: {
      fr: { translation: fr },
      en: { translation: en }
    },
    interpolation: { escapeValue: false }
  })

  return _i18n
}
