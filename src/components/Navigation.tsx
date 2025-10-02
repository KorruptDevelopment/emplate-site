"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, X, Home, FileText, Users, GitBranch } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { cfg } from "@/lib/config"
import { useTranslation } from "react-i18next"

/** SVG flags to avoid "GB" fallback on some systems */
function Flag({ code, className = "w-4 h-4" }: { code: "fr" | "en"; className?: string }) {
  if (code === "fr") {
    // French tricolour
    return (
      <svg viewBox="0 0 3 2" className={className} aria-label="France">
        <rect width="1" height="2" x="0" y="0" fill="#0055A4" />
        <rect width="1" height="2" x="1" y="0" fill="#fff" />
        <rect width="1" height="2" x="2" y="0" fill="#EF4135" />
      </svg>
    )
  }
  // United Kingdom (for English)
  return (
    <svg viewBox="0 0 60 30" className={className} aria-label="United Kingdom">
      <clipPath id="clip">
        <path d="M0,0H60V30H0z" />
      </clipPath>
      <g clipPath="url(#clip)">
        <path d="M0,0H60V30H0z" fill="#012169" />
        <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
        <path d="M0,0 L60,30 M60,0 L0,30" stroke="#C8102E" strokeWidth="3" />
        <path d="M30,0V30 M0,15H60" stroke="#fff" strokeWidth="10" />
        <path d="M30,0V30 M0,15H60" stroke="#C8102E" strokeWidth="6" />
      </g>
    </svg>
  )
}

export default function Navigation() {
  const [isOpen, setIsOpen] = useState(false)
  const [langOpen, setLangOpen] = useState(false)
  const pathname = usePathname()
  const { t, i18n } = useTranslation()

  const current = ((i18n.language || "fr").slice(0, 2) === "en" ? "en" : "fr") as "fr" | "en"
  const label = current === "fr" ? "Français" : "English"

  const links = [
    { href: "/", label: t("nav.home"), icon: Home },
    { href: "/whitelist", label: t("nav.whitelist"), icon: Users },
    { href: "/rules", label: t("nav.rules"), icon: FileText },
    { href: "/changelog", label: t("nav.changelog"), icon: GitBranch },
  ]

  const changeTo = async (lng: "fr" | "en") => {
    await i18n.changeLanguage(lng)
    try { localStorage.setItem("lang", lng) } catch {}
    setLangOpen(false)
  }

  return (
    <nav className="fixed top-0 w-full z-50 glass">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="text-xl font-bold text-gradient">
            {cfg.site.name}
          </Link>

          {/* Desktop */}
          <div className="hidden md:flex items-center gap-6 relative">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                  pathname === link.href
                    ? "bg-purple-500/20 text-purple-400"
                    : "hover:bg-white/5 hover:text-purple-400"
                }`}
              >
                <link.icon className="w-4 h-4" />
                {link.label}
              </Link>
            ))}

            {/* Lang dropdown */}
            <div className="relative">
              <button
                onClick={() => setLangOpen((o) => !o)}
                onBlur={() => setTimeout(() => setLangOpen(false), 150)}
                className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-white/5 transition-all"
                aria-haspopup="menu"
                aria-expanded={langOpen}
              >
                <Flag code={current} className="w-4 h-4" />
                <span>{label}</span>
              </button>

              <AnimatePresence>
                {langOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.98 }}
                    transition={{ duration: 0.12 }}
                    className="absolute right-0 mt-2 w-44 glass rounded-xl border border-white/10 shadow-xl overflow-hidden"
                    role="menu"
                  >
                    <button
                      onClick={() => changeTo("fr")}
                      className={`w-full text-left px-3 py-2.5 flex items-center gap-2 hover:bg-white/10 ${
                        current === "fr" ? "text-purple-400" : ""
                      }`}
                      role="menuitem"
                    >
                      <Flag code="fr" className="w-4 h-4" />
                      Français
                    </button>
                    <button
                      onClick={() => changeTo("en")}
                      className={`w-full text-left px-3 py-2.5 flex items-center gap-2 hover:bg-white/10 ${
                        current === "en" ? "text-purple-400" : ""
                      }`}
                      role="menuitem"
                    >
                      <Flag code="en" className="w-4 h-4" />
                      English
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Mobile toggle */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-white/10"
          >
            {isOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="md:hidden glass border-t border-white/10"
          >
            <div className="container mx-auto px-4 py-4 space-y-2">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center gap-2 px-4 py-3 rounded-lg transition-all ${
                    pathname === link.href
                      ? "bg-purple-500/20 text-purple-400"
                      : "hover:bg-white/5"
                  }`}
                >
                  <link.icon className="w-4 h-4" />
                  {link.label}
                </Link>
              ))}

              {/* Lang dropdown (mobile) */}
              <div className="relative">
                <button
                  onClick={() => setLangOpen((o) => !o)}
                  className="flex items-center gap-2 px-4 py-3 rounded-lg hover:bg-white/5 transition-all w-full justify-between"
                  aria-haspopup="menu"
                  aria-expanded={langOpen}
                >
                  <span className="flex items-center gap-2">
                    <Flag code={current} className="w-4 h-4" />
                    {label}
                  </span>
                  <span className="text-xs opacity-60">▼</span>
                </button>

                <AnimatePresence>
                  {langOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.98 }}
                      transition={{ duration: 0.12 }}
                      className="mt-2 w-full glass rounded-xl border border-white/10 shadow-xl overflow-hidden"
                      role="menu"
                    >
                      <button
                        onClick={() => {
                          changeTo("fr")
                          setIsOpen(false)
                        }}
                        className={`w-full text-left px-3 py-2.5 flex items-center gap-2 hover:bg-white/10 ${
                          current === "fr" ? "text-purple-400" : ""
                        }`}
                        role="menuitem"
                      >
                        <Flag code="fr" className="w-4 h-4" />
                        Français
                      </button>
                      <button
                        onClick={() => {
                          changeTo("en")
                          setIsOpen(false)
                        }}
                        className={`w-full text-left px-3 py-2.5 flex items-center gap-2 hover:bg-white/10 ${
                          current === "en" ? "text-purple-400" : ""
                        }`}
                        role="menuitem"
                      >
                        <Flag code="en" className="w-4 h-4" />
                        English
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}
