"use client"

import { useRef } from "react"
import { motion, useScroll, useTransform } from "framer-motion"
import { Trophy, Zap, Star, Heart, Globe, Users, ArrowUpRight } from "lucide-react"
import Reveal from "./Reveal"
import { useTranslation } from "react-i18next"

export default function ShowcaseSection() {
  const { t } = useTranslation()
  const containerRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: containerRef, offset: ["start end", "end start"] })
  const y = useTransform(scrollYProgress, [0, 1], [100, -100])

  const showcases = [
    { title: t("home.showcase.items.economy.title"),  desc: t("home.showcase.items.economy.desc"),  icon: Trophy, color: "from-yellow-500 to-orange-500" },
    { title: t("home.showcase.items.jobs.title"),     desc: t("home.showcase.items.jobs.desc"),     icon: Zap,    color: "from-purple-500 to-pink-500" },
    { title: t("home.showcase.items.events.title"),   desc: t("home.showcase.items.events.desc"),   icon: Star,   color: "from-blue-500 to-cyan-500" },
    { title: t("home.showcase.items.community.title"),desc: t("home.showcase.items.community.desc"),icon: Heart,  color: "from-red-500 to-pink-500" },
    { title: t("home.showcase.items.maps.title"),     desc: t("home.showcase.items.maps.desc"),     icon: Globe,  color: "from-green-500 to-teal-500" },
    { title: t("home.showcase.items.support.title"),  desc: t("home.showcase.items.support.desc"),  icon: Users,  color: "from-indigo-500 to-purple-500" },
  ]

  return (
    <section ref={containerRef} className="py-24 relative overflow-hidden">
      <motion.div style={{ y }} className="absolute inset-0 opacity-10" aria-hidden>
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500 rounded-full blur-3xl" />
      </motion.div>

      <div className="container mx-auto px-4 relative z-10">
        <Reveal>
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-4">
            {t("home.showcase.title")} <span className="text-gradient">{t("home.showcase.highlight")}</span>
          </h2>
          <p className="text-center text-gray-400 mb-16 max-w-2xl mx-auto">
            {t("home.showcase.subtitle")}
          </p>
        </Reveal>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {showcases.map((item, i) => (
            <Reveal key={i} delay={i * 0.1}>
              <motion.div whileHover={{ y: -10, scale: 1.02 }} className="relative group">
                <div className={`absolute inset-0 bg-gradient-to-r ${item.color} opacity-0 group-hover:opacity-20 rounded-2xl blur-xl transition-opacity`} />
                <div className="relative glass rounded-2xl p-6 border border-white/10 hover:border-white/20 transition-all">
                  <div className={`w-14 h-14 rounded-xl bg-gradient-to-r ${item.color} p-3 mb-4`}>
                    <item.icon className="w-full h-full text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-2">{item.title}</h3>
                  <p className="text-gray-400 text-sm">{item.desc}</p>
                  <motion.div
                    className="mt-4 flex items-center text-sm text-purple-400 cursor-pointer"
                    whileHover={{ x: 5 }}
                    aria-label={t("home.showcase.learnMore")}
                  >
                    {t("home.showcase.learnMore")} <ArrowUpRight className="w-4 h-4 ml-1" />
                  </motion.div>
                </div>
              </motion.div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
