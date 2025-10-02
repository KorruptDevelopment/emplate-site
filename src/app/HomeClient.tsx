"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { motion, useScroll, useTransform } from "framer-motion"
import {
  Copy, Sparkles, Send, ChevronRight,
  Gamepad2, MessageSquare, Link2,
  Server, Cpu, Activity, Shield, Users, Trophy, Zap, Heart
} from "lucide-react"
import Reveal from "@/components/Reveal"
import MagneticButton from "@/components/MagneticButton"
import AnimatedCounter from "@/components/AnimatedCounter"
import ShowcaseSection from "@/components/ShowcaseSection"
import { cfg } from "@/lib/config"
import { useTranslation } from "react-i18next"

type Status = {
  online: boolean
  players: number
  maxPlayers?: number
  ping: number | null
  updatedAt: string
}

export default function HomeClient({ initialStatus }: { initialStatus: Status }) {
  const { t } = useTranslation()
  const [copied, setCopied] = useState(false)
  const [status, setStatus] = useState<Status>(initialStatus)

  // Parallax
  const heroRef = useRef<HTMLDivElement | null>(null)
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] })
  const yBack = useTransform(scrollYProgress, [0, 1], ["0%", "-20%"])
  const yFloat = useTransform(scrollYProgress, [0, 1], ["0%", "-8%"])

  const copyIp = useCallback(async () => {
    const text = `${cfg.server.ip}:${cfg.server.port}`
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(text)
      else {
        const ta = document.createElement("textarea")
        ta.value = text
        document.body.appendChild(ta)
        ta.select()
        document.execCommand("copy")
        document.body.removeChild(ta)
      }
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      alert(`IP: ${text}`)
    }
  }, [])

  // Poll sans flash (conserve la dernière valeur affichée)
  useEffect(() => {
    let mounted = true
    const load = async () => {
      try {
        const res = await fetch("/api/status", { cache: "no-store" })
        const data: Status = await res.json()
        if (!mounted) return
        setStatus(prev => ({
          ...prev,
          ...data,
          players: Number.isFinite(data.players) ? data.players : prev.players ?? 0,
          maxPlayers: Number.isFinite(data.maxPlayers as number) ? data.maxPlayers : (prev.maxPlayers ?? 128),
        }))
      } catch {
        if (!mounted) return
        setStatus(prev => ({ ...prev, online: false }))
      }
    }
    load()
    const id = setInterval(load, 30_000)
    return () => { mounted = false; clearInterval(id) }
  }, [])

  const statusColors = status.online
    ? { ring: "border-emerald-400/30", dot: "bg-emerald-400", text: "text-emerald-200", pill: "bg-emerald-500/10" }
    : { ring: "border-rose-400/30",    dot: "bg-rose-400",    text: "text-rose-200",    pill: "bg-rose-500/10" }

  // Contenu traduit (listes)
  const quickSteps = [
    { step: 1, title: t("home.quick.steps.install.title"), desc: t("home.quick.steps.install.desc"), icon: Gamepad2, color: "from-purple-500 to-purple-600" },
    { step: 2, title: t("home.quick.steps.discord.title"), desc: t("home.quick.steps.discord.desc"), icon: MessageSquare, color: "from-blue-500 to-blue-600" },
    { step: 3, title: t("home.quick.steps.connect.title"), desc: t("home.quick.steps.connect.desc"), icon: Link2, color: "from-green-500 to-green-600" },
  ]

  const features = [
    { icon: Shield, title: t("home.features.stability.title"),  desc: t("home.features.stability.desc"),  gradient: "from-purple-600 to-pink-600" },
    { icon: Sparkles, title: t("home.features.content.title"),   desc: t("home.features.content.desc"),   gradient: "from-blue-600 to-cyan-600" },
    { icon: Users,   title: t("home.features.community.title"), desc: t("home.features.community.desc"), gradient: "from-green-600 to-teal-600" },
    { icon: Trophy,  title: t("home.features.events.title"),    desc: t("home.features.events.desc"),    gradient: "from-yellow-600 to-orange-600" },
    { icon: Zap,     title: t("home.features.progress.title"),  desc: t("home.features.progress.desc"),  gradient: "from-red-600 to-pink-600" },
    { icon: Heart,   title: t("home.features.support.title"),   desc: t("home.features.support.desc"),   gradient: "from-indigo-600 to-purple-600" },
  ]

  return (
    <>
      {/* Hero Section */}
      <header ref={heroRef} className="relative min-h-screen flex items-center pt-20 overflow-hidden">
        {/* Parallax background */}
        <motion.div style={{ y: yBack }} aria-hidden className="pointer-events-none absolute inset-0 opacity-70">
          <div className="absolute -bottom-1/3 -right-1/3 h-[80vmin] w-[80vmin] rounded-full blur-3xl bg-indigo-700/30" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-20%,rgba(255,255,255,0.08),transparent_60%)]" />
        </motion.div>

        <div className="container mx-auto px-4 py-20 relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div style={{ y: yFloat }}>
              {/* Badges */}
              <Reveal>
                <div className="flex flex-wrap items-center gap-3 mb-6">
                  {/* Badge statut */}
                  <motion.div
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full ${statusColors.pill} border ${statusColors.ring}`}
                    whileHover={{ scale: 1.05 }}
                    role="status"
                    aria-live="polite"
                  >
                    <span className="relative flex h-2 w-2">
                      <span className={`absolute inline-flex h-full w-full rounded-full ${statusColors.dot} opacity-75 animate-ping`} />
                      <span className={`relative inline-flex h-2 w-2 rounded-full ${statusColors.dot}`} />
                    </span>
                    <span className={`text-sm font-medium ${statusColors.text}`}>
                      {status.online ? t("common.online") : t("common.offline")}
                    </span>
                  </motion.div>

                  {/* Badge saison */}
                  <motion.div
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-500/10 border border-purple-500/20"
                    whileHover={{ scale: 1.05 }}
                  >
                    <Sparkles className="w-4 h-4 text-purple-300" />
                    <span className="text-sm text-purple-200">{t("home.hero.season")}</span>
                    <ChevronRight className="w-4 h-4 text-purple-300" />
                  </motion.div>
                </div>
              </Reveal>

              <Reveal delay={0.1}>
                <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 leading-tight">
                  <span className="text-gradient">{cfg.site.name}</span>
                </h1>
              </Reveal>

              <Reveal delay={0.2}>
                <p className="text-lg md:text-xl text-gray-300/95 mb-8 leading-relaxed">
                  {t("home.hero.subtitle")} <span className="text-purple-300 font-semibold">FiveM</span>.
                </p>
              </Reveal>

              <Reveal delay={0.3}>
                <div className="flex flex-wrap gap-4 mb-10">
                  <MagneticButton
                    href={`fivem://connect/${cfg.server.ip}:${cfg.server.port}`}
                    className="btn-primary flex items-center gap-2"
                    aria-label={t("home.cta.connect.aria")}
                  >
                    <Send className="w-5 h-5" />
                    {t("home.cta.connect.label")}
                  </MagneticButton>

                  <MagneticButton
                    onClick={copyIp}
                    className="btn-secondary flex items-center gap-2"
                    aria-label={t("home.cta.copyIp.aria")}
                  >
                    <Copy className="w-5 h-5" />
                    {copied ? t("home.cta.copyIp.done") : t("home.cta.copyIp.label")}
                  </MagneticButton>
                </div>
              </Reveal>

              <Reveal delay={0.4}>
                <div className="grid grid-cols-3 gap-4">
                  {/* Joueurs */}
                  <motion.div whileHover={{ scale: 1.05 }} className="glass rounded-lg p-4 border border-white/10">
                    <div className="flex items-center gap-2 mb-2">
                      <div className={`w-2 h-2 rounded-full ${status.online ? "bg-emerald-400" : "bg-rose-400"} animate-pulse`} />
                      <Server className="w-5 h-5 text-purple-300" />
                    </div>
                    <div className="text-2xl font-bold">
                      <AnimatedCounter value={status.players} suffix={`/${status.maxPlayers ?? 128}`} />
                    </div>
                    <div className="text-sm text-gray-400">{t("home.stats.players")}</div>
                  </motion.div>

                  {/* Statut */}
                  <motion.div whileHover={{ scale: 1.05 }} className="glass rounded-lg p-4 border border-white/10">
                    <Cpu className="w-5 h-5 text-purple-300 mb-2" />
                    <div className="text-2xl font-bold">
                      {status.online ? t("common.online") : t("common.offline")}
                    </div>
                    <div className="text-sm text-gray-400">{t("home.stats.status")}</div>
                  </motion.div>

                  {/* Ping */}
                  <motion.div whileHover={{ scale: 1.05 }} className="glass rounded-lg p-4 border border-white/10">
                    <Activity className="w-5 h-5 text-purple-300 mb-2" />
                    <div className="text-2xl font-bold">
                      <AnimatedCounter value={typeof status.ping === "number" ? status.ping : 0} suffix="ms" />
                    </div>
                    <div className="text-sm text-gray-400">{t("home.stats.ping")}</div>
                  </motion.div>
                </div>
              </Reveal>

              {/* SR-only pour lecteurs d’écran */}
              <div className="sr-only" role="status" aria-live="polite">
                {status.online ? t("home.a11y.serverOnline") : t("home.a11y.serverOffline")}
              </div>
            </motion.div>
          </div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          aria-hidden
        >
          <div className="w-6 h-10 border-2 border-white/20 rounded-full flex justify-center">
            <div className="w-1 h-3 bg-white/40 rounded-full mt-2" />
          </div>
        </motion.div>
      </header>

      {/* Quick Start Steps */}
      <section className="py-20" id="quickstart">
        <div className="container mx-auto px-4">
          <Reveal>
            <h2 className="text-4xl font-bold text-center mb-4">
              {t("home.quick.title")} <span className="text-gradient">{t("home.quick.highlight")}</span>
            </h2>
            <p className="text-center text-gray-400 mb-12 max-w-2xl mx-auto">
              {t("home.quick.subtitle")}
            </p>
          </Reveal>

          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {quickSteps.map((item, i) => (
              <Reveal key={item.step} delay={i * 0.1}>
                <motion.div whileHover={{ scale: 1.05, y: -5 }} className="relative group">
                  <div
                    className="absolute inset-0 bg-gradient-to-r opacity-0 group-hover:opacity-20 rounded-2xl blur-xl transition-opacity"
                    style={{ backgroundImage: `linear-gradient(to right, var(--tw-gradient-from), var(--tw-gradient-to))` }}
                  />
                  <div className="relative glass rounded-2xl p-6 border border-white/10 group-hover:border-white/20 transition-all">
                    <div className={`w-14 h-14 rounded-xl bg-gradient-to-r ${item.color} p-3 mb-4`}>
                      <item.icon className="w-full h-full text-white" />
                    </div>
                    <div className="text-sm text-purple-300 mb-2">
                      {t("home.quick.stepLabel", { step: item.step })}
                    </div>
                    <h3 className="text-xl font-bold mb-2">{item.title}</h3>
                    <p className="text-gray-400 text-sm">{item.desc}</p>
                  </div>
                </motion.div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20" id="features">
        <div className="container mx-auto px-4">
          <Reveal>
            <h2 className="text-4xl font-bold text-center mb-4">
              {t("home.features.title")} <span className="text-gradient">{t("home.features.highlight")}</span>
            </h2>
            <p className="text-center text-gray-400 mb-12 max-w-2xl mx-auto">
              {t("home.features.subtitle")}
            </p>
          </Reveal>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {features.map((f, i) => (
              <Reveal key={f.title} delay={i * 0.05}>
                <motion.div whileHover={{ scale: 1.03, y: -5 }} className="h-full">
                  <div className="h-full glass rounded-2xl p-6 border border-white/10 hover:border-white/20 transition-all group">
                    <div className={`w-12 h-12 rounded-lg bg-gradient-to-r ${f.gradient} p-2.5 mb-4 group-hover:scale-110 transition-transform`}>
                      <f.icon className="w-full h-full text-white" />
                    </div>
                    <h3 className="text-xl font-bold mb-2">{f.title}</h3>
                    <p className="text-gray-400 text-sm">{f.desc}</p>
                  </div>
                </motion.div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Showcase */}
      <ShowcaseSection />

      {/* CTA */}
      <section className="py-24 relative" id="play">
        <div className="container mx-auto px-4">
          <Reveal>
            <motion.div
              className="relative rounded-3xl bg-gradient-to-r from-purple-900/50 to-blue-900/50 backdrop-blur-xl border border-white/10 p-12 text-center overflow-hidden"
              whileHover={{ scale: 1.01 }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-purple-600/20 to-blue-600/20 animate-pulse" aria-hidden />
              <h2 className="text-4xl font-bold mb-4 relative z-10">{t("home.cta.title")}</h2>
              <p className="text-xl text-gray-200/90 mb-8 relative z-10">
                {t("home.cta.subtitle")}
              </p>

              <div className="flex flex-wrap gap-4 justify-center relative z-10">
                <MagneticButton
                  href={`fivem://connect/${cfg.server.ip}:${cfg.server.port}`}
                  className="btn-primary text-lg"
                >
                  {t("home.cta.playNow")}
                </MagneticButton>
                <MagneticButton href={cfg.links.discord} className="btn-secondary text-lg">
                  Discord
                </MagneticButton>
              </div>
            </motion.div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
