"use client"

import { useEffect, useMemo, useState, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Shield, AlertTriangle, Users, Car, Mic, Ban, Heart,
  Gamepad2, Clock, ChevronDown, ChevronRight, Search, Link as LinkIcon, CheckCircle2
} from "lucide-react"
import type { LucideIcon } from "lucide-react"
import Reveal from "@/components/Reveal"
import { useTranslation } from "react-i18next"
import rulesData from "@/data/rules.json"

/* ---------- Types ---------- */
type CategoryColor = "purple" | "blue" | "green" | "red" | "pink" | "orange"
type Rule = string
type JsonCategory = {
  id: string
  title: string              // <-- provient de rules.json, laissé tel quel (FR ou EN selon l’acheteur)
  icon: keyof typeof ICONS
  color: CategoryColor
  rules: Rule[]              // <-- idem
}
type RulesJson = {
  meta?: { updated?: string; staff?: number | string; fairplay?: string }
  categories: JsonCategory[]
}

/* ---------- Icônes ---------- */
const ICONS = {
  Shield, Mic, Car, AlertTriangle, Heart, Ban,
} satisfies Record<string, LucideIcon>

/* ---------- Couleurs (pas de classes dynamiques Tailwind) ---------- */
const COLOR_STYLES: Record<CategoryColor, { bg: string; text: string; dot: string; border: string; glow: string }> = {
  purple: { bg: "bg-fuchsia-500/15", text: "text-fuchsia-400", dot: "bg-fuchsia-400", border: "border-fuchsia-500", glow: "shadow-[0_0_30px_rgba(217,70,239,0.25)]" },
  blue:   { bg: "bg-sky-500/15",     text: "text-sky-400",     dot: "bg-sky-400",     border: "border-sky-500",     glow: "shadow-[0_0_30px_rgba(14,165,233,0.25)]" },
  green:  { bg: "bg-emerald-500/15", text: "text-emerald-400", dot: "bg-emerald-400", border: "border-emerald-500", glow: "shadow-[0_0_30px_rgba(16,185,129,0.25)]" },
  red:    { bg: "bg-rose-500/15",    text: "text-rose-400",    dot: "bg-rose-400",    border: "border-rose-500",    glow: "shadow-[0_0_30px_rgba(244,63,94,0.25)]" },
  pink:   { bg: "bg-pink-500/15",    text: "text-pink-400",    dot: "bg-pink-400",    border: "border-pink-500",    glow: "shadow-[0_0_30px_rgba(236,72,153,0.25)]" },
  orange: { bg: "bg-amber-500/15",   text: "text-amber-400",   dot: "bg-amber-400",   border: "border-amber-500",   glow: "shadow-[0_0_30px_rgba(245,158,11,0.25)]" },
}

/* ---------- Anim ---------- */
const cardVariants = {
  initial: { opacity: 0, y: 8, scale: 0.98 },
  enter:   { opacity: 1, y: 0, scale: 1, transition: { duration: 0.25, ease: "easeOut" } },
}
const rowVariants = {
  hidden: { opacity: 0, x: -12 },
  show: (i: number) => ({ opacity: 1, x: 0, transition: { delay: i * 0.035, duration: 0.22 } })
}

/* ---------- Utils ---------- */
function cx(...xs: Array<string | false | null | undefined>) {
  return xs.filter(Boolean).join(" ")
}

export default function RulesPage() {
  const { t, i18n } = useTranslation()
  const data = rulesData as RulesJson

  const [activeCategory, setActiveCategory] = useState<string | null>(null)
  const [q, setQ] = useState("")
  const [acceptedAt, setAcceptedAt] = useState<string | null>(null)

  // Deep-link
  useEffect(() => {
    const url = new URL(window.location.href)
    const cat = url.searchParams.get("cat")
    if (cat) setActiveCategory(cat)
  }, [])

  // Accord (localStorage)
  useEffect(() => {
    const t = localStorage.getItem("rules.acceptedAt")
    if (t) setAcceptedAt(t)
  }, [])
  const acceptRules = useCallback(() => {
    const t = new Date().toISOString()
    localStorage.setItem("rules.acceptedAt", t)
    setAcceptedAt(t)
  }, [])

  // Dérivés
  const categories = data.categories
  const totalRules = useMemo(() => categories.reduce((n, c) => n + c.rules.length, 0), [categories])

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (!s) return categories
    return categories
      .map(cat => ({ ...cat, rules: cat.rules.filter(r => r.toLowerCase().includes(s)) }))
      .filter(cat => cat.rules.length > 0)
  }, [q, categories])
  const filteredCount = useMemo(() => filtered.reduce((n, c) => n + c.rules.length, 0), [filtered])

  const jumpTo = (id: string) => {
    setActiveCategory(prev => (prev === id ? null : id))
    const url = new URL(window.location.href)
    url.searchParams.set("cat", id)
    history.replaceState({}, "", url.toString())
    setTimeout(() => document.getElementById(`cat-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }), 10)
  }

  const copyAnchor = (catId: string, ruleIndex: number) => {
    const url = new URL(window.location.href)
    url.searchParams.set("cat", catId)
    url.hash = `rule-${catId}-${ruleIndex}`
    navigator.clipboard.writeText(url.toString())
  }

  return (
    <div className="min-h-screen pt-24 pb-16">
      {/* Un seul Reveal autour de tout pour éviter le flash au refresh */}
      <Reveal className="container mx-auto px-4" delay={0.02}>
        {/* Header */}
        <div>
          <h1 className="text-5xl md:text-6xl font-extrabold text-center mb-3">
            <span className="text-gradient">{t("rules.title")}</span>
          </h1>
          <p className="text-lg text-gray-400 text-center mb-8 max-w-2xl mx-auto">
            {t("rules.subtitle")}
          </p>
        </div>

        {/* Barre d’actions */}
        <div className="max-w-4xl mx-auto mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Recherche */}
          <div className="md:col-span-2">
            <label htmlFor="rule-search" className="sr-only">{t("rules.search.label")}</label>
            <div className="glass rounded-xl px-4 py-2.5 flex items-center gap-3">
              <Search className="w-5 h-5 text-gray-400" />
              <input
                id="rule-search"
                value={q}
                onChange={e => setQ(e.target.value)}
                placeholder={t("rules.search.placeholder") as string}
                className="w-full bg-transparent outline-none text-sm"
              />
              <span className="text-xs text-gray-500">{filteredCount}/{totalRules}</span>
            </div>
          </div>

          {/* Accord */}
          <div className="flex items-stretch">
            <button
              onClick={acceptRules}
              className={cx(
                "glass rounded-xl px-4 py-2.5 w-full text-left flex items-center justify-between gap-3 hover:bg-white/5 transition",
                acceptedAt ? "border border-emerald-500/40" : ""
              )}
              aria-pressed={!!acceptedAt}
            >
              <span className="text-sm">
                {acceptedAt ? (
                  <>
                    <span className="font-medium">{t("rules.accept.saved")}</span>
                    <span className="block text-gray-400 text-xs">
                      {new Date(acceptedAt).toLocaleString(
                        i18n.language === "en" ? "en-GB" : "fr-FR",
                        { dateStyle: "medium", timeStyle: "short" }
                      )}
                    </span>
                  </>
                ) : (
                  <span className="font-medium">{t("rules.accept.cta")}</span>
                )}
              </span>
              {acceptedAt ? <CheckCircle2 className="w-5 h-5 text-emerald-400" /> : <Shield className="w-5 h-5 text-fuchsia-400" />}
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-4 gap-4 mb-10 max-w-4xl mx-auto">
          {[
            { icon: Shield,   label: t("rules.stats.rules"),    value: String(totalRules) },
            { icon: Clock,    label: t("rules.stats.updated"),  value: String(data?.meta?.updated ?? "—") },
            { icon: Users,    label: t("rules.stats.staff"),    value: String(data?.meta?.staff ?? "—") },
            { icon: Gamepad2, label: t("rules.stats.fairplay"), value: String(data?.meta?.fairplay ?? "—") },
          ].map((s, i) => (
            <motion.div
              key={i}
              variants={cardVariants}
              initial="initial"
              whileInView="enter"
              viewport={{ once: true }}
              whileHover={{ scale: 1.03 }}
              className="glass rounded-xl p-4 text-center"
            >
              <s.icon className="w-7 h-7 text-fuchsia-400 mx-auto mb-1.5" />
              <div className="text-2xl font-bold leading-tight">{s.value}</div>
              <div className="text-xs text-gray-400">{s.label}</div>
            </motion.div>
          ))}
        </div>

        {/* Index rapide */}
        <div className="max-w-4xl mx-auto flex flex-wrap gap-2 mb-6">
          {categories.map(cat => {
            const Icon = ICONS[cat.icon]
            const color = COLOR_STYLES[cat.color]
            const isOpen = activeCategory === cat.id
            return (
              <button
                key={cat.id}
                onClick={() => jumpTo(cat.id)}
                className={cx("px-3 py-1.5 rounded-full text-sm border hover:opacity-90 transition inline-flex items-center gap-2", color.bg, color.text, color.border)}
                aria-pressed={isOpen}
              >
                <span className={cx("w-2 h-2 rounded-full", color.dot)} aria-hidden />
                <Icon className="w-4 h-4" />
                {cat.title /* <-- issu du JSON, laissé tel quel */}
              </button>
            )
          })}
        </div>

        {/* Catégories */}
        <div className="max-w-4xl mx-auto space-y-4">
          <AnimatePresence initial={false}>
            {filtered.map((category, i) => {
              const Icon = ICONS[category.icon]
              const open = activeCategory === category.id
              const color = COLOR_STYLES[category.color]
              return (
                <motion.section
                  key={category.id}
                  id={`cat-${category.id}`}
                  className={cx("glass rounded-xl overflow-hidden border border-white/10", open && color.glow)}
                  variants={cardVariants}
                  initial="initial"
                  whileInView="enter"
                  viewport={{ once: true }}
                >
                  {/* Header */}
                  <button
                    onClick={() => setActiveCategory(open ? null : category.id)}
                    className="w-full px-6 py-4 flex items-center justify-between hover:bg-white/5 transition-colors"
                    aria-expanded={open}
                    aria-controls={`panel-${category.id}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={cx("p-2 rounded-lg", color.bg)}>
                        <Icon className={cx("w-6 h-6", color.text)} />
                      </div>
                      <h2 className="text-lg md:text-xl font-semibold">{category.title /* <-- JSON */}</h2>
                      <span className="text-xs md:text-sm text-gray-400">
                        {t("rules.count", { count: category.rules.length })}
                      </span>
                    </div>
                    <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>
                      <ChevronDown className="w-5 h-5" />
                    </motion.div>
                  </button>

                  {/* Panel */}
                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.div
                        id={`panel-${category.id}`}
                        key="panel"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28 }}
                        className="overflow-hidden"
                      >
                        <div className="px-6 pb-6 space-y-3">
                          {category.rules.map((rule, j) => (
                            <motion.div
                              key={j}
                              id={`rule-${category.id}-${j}`}
                              custom={j}
                              variants={rowVariants}
                              initial="hidden"
                              animate="show"
                              className="group flex items-start gap-3 p-3 rounded-lg border border-white/5 bg-white/5"
                            >
                              <ChevronRight className={cx("w-4 h-4 mt-0.5 flex-shrink-0", color.text)} />
                              <span className="text-sm leading-relaxed">
                                {rule /* <-- JSON */}
                              </span>
                              <button
                                onClick={() => copyAnchor(category.id, j)}
                                className="ml-auto opacity-0 group-hover:opacity-100 transition p-2 rounded-md hover:bg-white/10"
                                title={t("rules.copyLinkTitle") as string}
                              >
                                <LinkIcon className="w-4 h-4 text-gray-400" />
                              </button>
                            </motion.div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.section>
              )
            })}
          </AnimatePresence>
        </div>

        {/* Note */}
        <motion.div whileHover={{ scale: 1.01 }} className="mt-10 max-w-4xl mx-auto">
          <div className="glass rounded-xl p-6 border-l-4 border-fuchsia-500">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-6 h-6 text-amber-400 flex-shrink-0" />
              <div>
                <h3 className="font-semibold mb-1.5">{t("rules.note.title")}</h3>
                <p className="text-sm text-gray-400">{t("rules.note.text")}</p>
              </div>
            </div>
          </div>
        </motion.div>
      </Reveal>
    </div>
  )
}
