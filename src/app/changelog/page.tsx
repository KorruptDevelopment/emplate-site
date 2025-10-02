"use client"

import { useEffect, useMemo, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Bug, Plus, Minus, AlertCircle, TrendingUp,
  Calendar, GitBranch, Tag, Zap, Filter, Check, Link2, ChevronDown
} from "lucide-react"
import Reveal from "@/components/Reveal"
import { useTranslation } from "react-i18next"

type ChangeType = "new" | "improvement" | "fix" | "remove" | "other"
type ReleaseType = "major" | "minor"
type Change = { type: ChangeType; text: string }
type Update = { version: string; date: string; type: ReleaseType; changes: Change[] }

// Helpers UI (icônes & couleurs)
const typeIcon = (t: ChangeType) =>
  t === "new" ? Plus :
  t === "improvement" ? TrendingUp :
  t === "fix" ? Bug :
  t === "remove" ? Minus :
  AlertCircle

const typeColor = (t: ChangeType) =>
  t === "new" ? "text-emerald-400" :
  t === "improvement" ? "text-blue-400" :
  t === "fix" ? "text-amber-400" :
  t === "remove" ? "text-rose-400" :
  "text-gray-400"

const typeBg = (t: ChangeType) =>
  t === "new" ? "bg-emerald-500/20" :
  t === "improvement" ? "bg-blue-500/20" :
  t === "fix" ? "bg-amber-500/20" :
  t === "remove" ? "bg-rose-500/20" :
  "bg-gray-500/20"

// localStorage keys
const SEEN_KEY = "changelog_last_seen"
const COLLAPSE_KEY = "changelog_collapsed"

export default function ChangelogPage() {
  // OPTION A : pas de namespace ici
  const { t } = useTranslation()

  const [updates, setUpdates] = useState<Update[]>([])
  const [activeFilters, setActiveFilters] = useState<ChangeType[]>([])
  const [copied, setCopied] = useState<string | null>(null)
  const [collapsed, setCollapsed] = useState<string[]>([])
  const [lastSeen, setLastSeen] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Load persisted state
  useEffect(() => {
    try {
      setLastSeen(localStorage.getItem(SEEN_KEY))
      const raw = localStorage.getItem(COLLAPSE_KEY)
      if (raw) setCollapsed(JSON.parse(raw))
    } catch {}
  }, [])

  // Fetch JSON from API (le texte des changements reste tel quel)
  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        setLoading(true)
        const res = await fetch("/api/changelog", { cache: "no-store" })
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const json: Update[] = await res.json()

        const clean = Array.isArray(json)
          ? json.filter(u => u && typeof u.version === "string" && Array.isArray(u.changes))
          : []

        if (mounted) setUpdates(clean)
      } catch (e) {
        console.error(e)
        if (mounted) setError(t("changelog.errors.load"))
      } finally {
        if (mounted) setLoading(false)
      }
    })()
    return () => { mounted = false }
  }, [t])

  const latestVersion = updates[0]?.version ?? "—"
  const latestIsNew = lastSeen !== latestVersion

  const stats = useMemo(() => {
    let fixes = 0
    for (const u of updates) fixes += u.changes.filter(c => c.type === "fix").length
    return { totalUpdates: updates.length, fixes, current: latestVersion }
  }, [updates, latestVersion])

  const FILTERS: { key: ChangeType; label: string }[] = [
    { key: "new",         label: t("changelog.filters.new") },
    { key: "improvement", label: t("changelog.filters.improvements") },
    { key: "fix",         label: t("changelog.filters.fixes") },
    { key: "remove",      label: t("changelog.filters.removals") },
  ]

  const toggleFilter = (key: ChangeType) =>
    setActiveFilters(prev => prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key])

  const clearFilters = () => setActiveFilters([])

  const isCollapsed = (v: string) => collapsed.includes(v)
  const toggleCollapsed = (v: string) => {
    setCollapsed(prev => {
      const next = prev.includes(v) ? prev.filter(x => x !== v) : [...prev, v]
      try { localStorage.setItem(COLLAPSE_KEY, JSON.stringify(next)) } catch {}
      return next
    })
  }

  const markAsSeen = () => {
    try { localStorage.setItem(SEEN_KEY, latestVersion); setLastSeen(latestVersion) } catch {}
  }

  const filtered = useMemo(() => {
    return updates
      .map(u => ({
        ...u,
        changes: u.changes.filter(c => activeFilters.length === 0 || activeFilters.includes(c.type)),
      }))
      .filter(u => u.changes.length > 0)
  }, [updates, activeFilters])

  const copyPermalink = async (version: string) => {
    const url = `${window.location.origin}${window.location.pathname}#v${version}`
    try {
      await navigator.clipboard.writeText(url)
      setCopied(version)
      setTimeout(() => setCopied(null), 1500)
    } catch {
      setCopied(null)
      alert(url)
    }
  }

  return (
    <div className="min-h-screen pt-24 pb-12">
      <div className="container mx-auto px-4">
        <Reveal>
          <h1 className="text-5xl md:text-6xl font-bold text-center mb-4">
            <span className="text-gradient">{t("changelog.title")}</span>
          </h1>
          <p className="text-xl text-gray-400 text-center mb-8 max-w-2xl mx-auto">
            {t("changelog.subtitle")}
          </p>
        </Reveal>

        {/* Toolbar (Filtres) */}
        <Reveal delay={0.05}>
          <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
            <span className="inline-flex items-center gap-2 text-sm text-gray-400">
              <Filter className="w-4 h-4" /> {t("changelog.filters.label")}
            </span>
            {FILTERS.map(f => {
              const active = activeFilters.includes(f.key)
              return (
                <button
                  key={f.key}
                  onClick={() => toggleFilter(f.key)}
                  className={`px-3 py-1.5 rounded-lg text-sm border transition
                  ${active ? "bg-purple-500/20 border-purple-400/30 text-purple-200" : "bg-white/5 border-white/10 text-gray-300 hover:border-white/20"}`}
                >
                  {f.label}
                </button>
              )
            })}
            {activeFilters.length > 0 && (
              <button
                onClick={clearFilters}
                className="text-sm px-3 py-1.5 rounded-lg border bg-white/5 border-white/10 hover:border-white/20"
              >
                {t("changelog.filters.reset")}
              </button>
            )}
          </div>
        </Reveal>

        {/* Loading / Error */}
        {loading && (
          <div className="max-w-4xl mx-auto mb-10 text-center text-gray-400">
            {t("changelog.loading")}
          </div>
        )}
        {error && (
          <div className="max-w-4xl mx-auto mb-10 text-center text-rose-300">
            {error}
          </div>
        )}

        {/* Stats */}
        {!loading && !error && (
          <Reveal delay={0.1}>
            <div className="grid md:grid-cols-3 gap-4 mb-12 max-w-3xl mx-auto">
              <motion.div whileHover={{ scale: 1.05 }} className="glass rounded-xl p-4 text-center relative">
                {latestIsNew && (
                  <span className="absolute -top-2 right-2 px-2 py-0.5 text-xs rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                    {t("changelog.badges.new")}
                  </span>
                )}
                <Zap className="w-8 h-8 text-purple-400 mx-auto mb-2" />
                <div className="text-2xl font-bold">v{stats.current}</div>
                <div className="text-sm text-gray-400">{t("changelog.stats.currentVersion")}</div>
              </motion.div>

              <motion.div whileHover={{ scale: 1.05 }} className="glass rounded-xl p-4 text-center">
                <GitBranch className="w-8 h-8 text-blue-400 mx-auto mb-2" />
                <div className="text-2xl font-bold">{stats.totalUpdates}</div>
                <div className="text-sm text-gray-400">{t("changelog.stats.updates")}</div>
              </motion.div>

              <motion.div whileHover={{ scale: 1.05 }} className="glass rounded-xl p-4 text-center">
                <Bug className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
                <div className="text-2xl font-bold">{stats.fixes}</div>
                <div className="text-sm text-gray-400">{t("changelog.stats.fixedBugs")}</div>
              </motion.div>
            </div>

            {latestIsNew && (
              <div className="max-w-3xl mx-auto mb-6 flex justify-center">
                <button
                  onClick={markAsSeen}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border bg-white/5 border-white/10 hover:border-white/20 text-sm"
                >
                  <Check className="w-4 h-4" /> {t("changelog.markAsSeen")}
                </button>
              </div>
            )}
          </Reveal>
        )}

        {/* Timeline */}
        {!loading && !error && (
          <div className="max-w-4xl mx-auto">
            <div className="relative">
              <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gradient-to-b from-purple-500 to-blue-500" />
              {filtered.map((u, i) => {
                const isNew = i === 0 && latestIsNew
                const collapsedState = isCollapsed(u.version)
                return (
                  <Reveal key={u.version} delay={0.1 + i * 0.06}>
                    <section id={`v${u.version}`} className="scroll-mt-24">
                      <motion.div whileHover={{ scale: 1.01 }} className="relative flex gap-8 mb-8">
                        <div className="relative z-10">
                          <motion.div
                            whileHover={{ scale: 1.1 }}
                            className={`w-16 h-16 rounded-full flex items-center justify-center ${
                              u.type === "major" ? "bg-gradient-to-br from-purple-500 to-blue-500" : "glass"
                            }`}
                          >
                            <Tag className="w-6 h-6" />
                          </motion.div>
                        </div>
                        <div id={`rel-${u.version}`} className="flex-1 glass rounded-xl p-6 border border-white/10">
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <h3 className="text-2xl font-bold flex items-center gap-3">
                                {t("changelog.version")} {u.version}
                                {u.type === "major" && (
                                  <span className="px-2 py-0.5 bg-purple-500/20 text-purple-300 rounded text-xs border border-purple-400/20">
                                    {t("changelog.release.major")}
                                  </span>
                                )}
                                {isNew && (
                                  <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 rounded text-xs border border-emerald-400/20">
                                    {t("changelog.badges.new")}
                                  </span>
                                )}
                              </h3>
                              <div className="flex items-center gap-2 text-sm text-gray-400 mt-1">
                                <Calendar className="w-4 h-4" /> {u.date}
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => copyPermalink(u.version)}
                                className="inline-flex items-center gap-1.5 text-sm px-2.5 py-1.5 rounded-lg border bg-white/5 border-white/10 hover:border-white/20"
                              >
                                {copied === u.version ? <Check className="w-4 h-4" /> : <Link2 className="w-4 h-4" />}
                                {copied === u.version ? t("changelog.copied") : t("changelog.permalink")}
                              </button>
                              <button
                                onClick={() => toggleCollapsed(u.version)}
                                className="inline-flex items-center gap-1.5 text-sm px-2.5 py-1.5 rounded-lg border bg-white/5 border-white/10 hover:border-white/20"
                              >
                                <ChevronDown className={`w-4 h-4 transition-transform ${collapsedState ? "-rotate-90" : ""}`} />
                                {collapsedState ? t("changelog.show") : t("changelog.hide")}
                              </button>
                            </div>
                          </div>

                          <AnimatePresence initial={false}>
                            {!collapsedState && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.25 }}
                                className="overflow-hidden"
                              >
                                <div className="mt-5 space-y-2">
                                  {u.changes.map((c, j) => {
                                    const Icon = typeIcon(c.type)
                                    return (
                                      <motion.div
                                        key={`${u.version}-${j}`}
                                        initial={{ opacity: 0, x: -12 }}
                                        whileInView={{ opacity: 1, x: 0 }}
                                        viewport={{ once: true, amount: 0.2 }}
                                        transition={{ delay: 0.05 + j * 0.03 }}
                                        className="flex items-start gap-3"
                                      >
                                        <div className={`p-1.5 rounded-lg ${typeBg(c.type)} mt-0.5`}>
                                          <Icon className={`w-4 h-4 ${typeColor(c.type)}`} />
                                        </div>
                                        <span className="text-sm leading-relaxed">{c.text}</span>
                                      </motion.div>
                                    )
                                  })}
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </motion.div>
                    </section>
                  </Reveal>
                )
              })}
            </div>
          </div>
        )}

        {/* Roadmap */}
        <Reveal delay={0.4}>
          <motion.div whileHover={{ scale: 1.02 }} className="mt-16 max-w-4xl mx-auto">
            <div className="glass rounded-xl p-6 border-l-4 border-purple-500">
              <h3 className="text-xl font-bold mb-3 flex items-center gap-2">
                <Zap className="w-5 h-5 text-purple-400" />
                {t("changelog.roadmap.title")}
              </h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li className="flex items-center gap-2"><div className="w-2 h-2 bg-purple-400 rounded-full" /> {t("changelog.roadmap.items.0")}</li>
                <li className="flex items-center gap-2"><div className="w-2 h-2 bg-purple-400 rounded-full" /> {t("changelog.roadmap.items.1")}</li>
                <li className="flex items-center gap-2"><div className="w-2 h-2 bg-purple-400 rounded-full" /> {t("changelog.roadmap.items.2")}</li>
              </ul>
            </div>
          </motion.div>
        </Reveal>
      </div>
    </div>
  )
}
