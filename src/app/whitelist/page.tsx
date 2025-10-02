"use client"

import { memo, useMemo, useRef, useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Send, Check, User, Mail, Calendar,
  MessageSquare, Shield, Award, AlertCircle, Sparkles,
  ChevronLeft, ChevronRight
} from "lucide-react"
import Reveal from "@/components/Reveal"
import { useTranslation } from "react-i18next"

/* ------------ constantes de persistance ------------ */
const STEP_KEY = "whitelist_step"
const DATA_KEY = "whitelist_data"

/* ---------- StepDot (1 seul connecteur à droite) ---------- */
const StepDot = memo(function StepDot({
  i, step, total,
}: { i: number; step: number; total: number }) {
  const idx = i + 1
  const completed = idx < step
  const current   = idx === step
  const rightFilled = step > idx

  return (
    <div className="relative flex items-center">
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center border ${
          completed
            ? "bg-emerald-500/20 border-emerald-400/40"
            : current
            ? "bg-purple-500/20 border-purple-400/40"
            : "bg-white/5 border-white/20"
        }`}
      >
        {completed ? (
          <Check className="w-4 h-4 text-emerald-300" />
        ) : current ? (
          <div className="relative">
            <div className="absolute inset-0 rounded-full animate-ping bg-purple-400/40" />
            <div className="relative w-2.5 h-2.5 rounded-full bg-purple-300" />
          </div>
        ) : (
          <span className="text-xs text-gray-300">{idx}</span>
        )}
      </div>

      {i < total - 1 && (
        <div className="w-16 h-1.5 rounded-full bg-white/10 ml-2 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-purple-500 to-blue-500 transition-[width] duration-300"
            style={{ width: rightFilled ? "100%" : "0%" }}
          />
        </div>
      )}
    </div>
  )
})

export default function WhitelistPage() {
  // NOTE: default ns; we prefix keys with 'whitelist.'
  const { t } = useTranslation()

  const totalSteps = 3
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    age: "",
    discord: "",
    email: "",
    experience: "",
    motivation: "",
    rules: false,
  })
  const [touched, setTouched] = useState<Record<string, boolean>>({})

  // -------- validations --------
  const isNonEmpty = (s: string) => s.trim().length > 0
  const isAdult = (n: string) => Number(n) >= 16
  const isValidEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)
  const isValidDiscord = (s: string) => s.trim().length >= 3
  const motivationLongEnough = (s: string) => s.trim().length >= 30

  const step1Valid = useMemo(
    () => isNonEmpty(formData.name) && isAdult(formData.age) && isValidDiscord(formData.discord) && isValidEmail(formData.email),
    [formData]
  )
  const step2Valid = useMemo(() => motivationLongEnough(formData.motivation), [formData.motivation])
  const step3Valid = useMemo(() => formData.rules, [formData.rules])

  const canNext = step === 1 ? step1Valid : step === 2 ? step2Valid : false
  const canSubmit = step3Valid

  const markTouched = (key: string) => setTouched(t => ({ ...t, [key]: true }))

  const nextStep = () => setStep(s => Math.min(s + 1, totalSteps))
  const prevStep = () => setStep(s => Math.max(s - 1, 1))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!canSubmit) return

    setLoading(true)
    try {
      const res = await fetch("/api/whitelist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      if (!res.ok) {
        const j = await res.json().catch(() => ({}))
        throw new Error(j?.error || t("whitelist.errors.submit"))
      }

      setSubmitted(true)
      try {
        localStorage.removeItem(STEP_KEY)
        localStorage.removeItem(DATA_KEY)
      } catch {}
    } catch (err) {
      console.error(err)
      alert(t("whitelist.errors.retry"))
    } finally {
      setLoading(false)
    }
  }

  const requirements = [
    { icon: Calendar,      text: t("whitelist.requirements.age"),        required: true  },
    { icon: MessageSquare, text: t("whitelist.requirements.discord"),    required: true  },
    { icon: Shield,        text: t("whitelist.requirements.rules"),      required: true  },
    { icon: Award,         text: t("whitelist.requirements.experience"), required: false },
  ]

  const Hint = ({ show, children }: { show: boolean; children: React.ReactNode }) =>
    show ? <p className="mt-1 text-xs text-rose-300/90">{children}</p> : null

  /* --------- PERSISTENCE: load --------- */
  const desiredStepRef = useRef<number>(1)
  const initAppliedRef = useRef(false)

  useEffect(() => {
    try {
      const rawData = localStorage.getItem(DATA_KEY)
      if (rawData) {
        const parsed = JSON.parse(rawData)
        setFormData((prev) => ({ ...prev, ...parsed }))
      }
      const rawStep = localStorage.getItem(STEP_KEY)
      if (rawStep) {
        const parsed = Math.max(1, Math.min(totalSteps, parseInt(rawStep, 10)))
        desiredStepRef.current = isNaN(parsed) ? 1 : parsed
      }
    } catch {}
  }, [totalSteps])

  // applique l'étape souhaitée après que les validations soient calculées
  useEffect(() => {
    if (initAppliedRef.current) return
    const desired = desiredStepRef.current
    let allowed = 1
    if (desired >= 2 && step1Valid) allowed = 2
    if (desired >= 3 && step1Valid && step2Valid) allowed = 3
    setStep(allowed)
    initAppliedRef.current = true
  }, [step1Valid, step2Valid])

  /* --------- PERSISTENCE: save --------- */
  useEffect(() => {
    try { localStorage.setItem(STEP_KEY, String(step)) } catch {}
  }, [step])

  useEffect(() => {
    try { localStorage.setItem(DATA_KEY, JSON.stringify(formData)) } catch {}
  }, [formData])

  return (
    <div className="min-h-screen pt-24 pb-16 relative">
      <div className="absolute inset-0 bg-gradient-to-b from-purple-900/20 via-transparent to-blue-900/20" aria-hidden />

      <div className="container mx-auto px-4 relative">
        <Reveal>
          <div className="text-center mb-12">
            <motion.div
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-500/10 border border-purple-500/20 mb-4"
              whileHover={{ scale: 1.05 }}
            >
              <Sparkles className="w-4 h-4 text-purple-300" />
              <span className="text-sm text-purple-200">{t("whitelist.badge")}</span>
            </motion.div>
            <h1 className="text-5xl md:text-6xl font-bold mb-4">
              <span className="text-gradient">{t("whitelist.title")}</span>
            </h1>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              {t("whitelist.subtitle")}
            </p>
          </div>
        </Reveal>

        <div className="grid lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
          {/* Requirements */}
          <Reveal delay={0.1}>
            <div className="glass rounded-2xl p-8">
              <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <AlertCircle className="w-6 h-6 text-purple-400" />
                {t("whitelist.prereq.title")}
              </h2>
              <div className="space-y-4">
                {requirements.map((req, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 + i * 0.1 }}
                    className="flex items-center gap-3"
                  >
                    <div className={`p-2 rounded-lg ${req.required ? "bg-purple-500/20" : "bg-blue-500/20"}`}>
                      <req.icon className={`w-5 h-5 ${req.required ? "text-purple-400" : "text-blue-400"}`} />
                    </div>
                    <span className="flex-1">{req.text}</span>
                    {req.required ? (
                      <span className="text-xs text-purple-400 bg-purple-500/20 px-2 py-1 rounded">{t("whitelist.prereq.required")}</span>
                    ) : (
                      <span className="text-xs text-blue-400 bg-blue-500/20 px-2 py-1 rounded">{t("whitelist.prereq.recommended")}</span>
                    )}
                  </motion.div>
                ))}
              </div>
            </div>
          </Reveal>

          {/* Form wizard */}
          <Reveal delay={0.2}>
            <div className="glass rounded-2xl p-8">
              {!submitted ? (
                <form onSubmit={handleSubmit} className="space-y-8" noValidate>
                  {/* Progress bar */}
                  <div className="flex items-center justify-center gap-3 mb-1">
                    {Array.from({ length: totalSteps }, (_, i) => (
                      <StepDot key={i} i={i} step={step} total={totalSteps} />
                    ))}
                  </div>
                  <div className="text-center text-xs text-gray-400">
                    {step === 1 ? t("whitelist.steps.labels.step1") : step === 2 ? t("whitelist.steps.labels.step2") : t("whitelist.steps.labels.step3")}
                  </div>

                  {/* Steps */}
                  <AnimatePresence mode="wait">
                    {step === 1 && (
                      <motion.div
                        key="step1"
                        initial={{ opacity: 0, x: 40 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -40 }}
                        transition={{ duration: 0.3 }}
                        className="space-y-6"
                      >
                        <div>
                          <label className="block text-sm font-medium mb-2">{t("whitelist.form.labels.name")}</label>
                          <div className="relative">
                            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                              type="text" required
                              className={`w-full pl-10 pr-4 py-3 glass rounded-lg focus:outline-none focus:ring-2 ${
                                touched.name && !isNonEmpty(formData.name) ? "focus:ring-rose-500" : "focus:ring-purple-500"
                              }`}
                              placeholder={t("whitelist.form.placeholders.name") as string}
                              value={formData.name}
                              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                              onBlur={() => markTouched("name")}
                            />
                          </div>
                          <Hint show={!!touched.name && !isNonEmpty(formData.name)}>{t("whitelist.form.hints.nameRequired")}</Hint>
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium mb-2">{t("whitelist.form.labels.age")}</label>
                            <input
                              type="number" required min={16}
                              className={`w-full px-4 py-3 glass rounded-lg focus:outline-none focus:ring-2 ${
                                touched.age && !isAdult(formData.age) ? "focus:ring-rose-500" : "focus:ring-purple-500"
                              }`}
                              placeholder={t("whitelist.form.placeholders.age") as string}
                              value={formData.age}
                              onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                              onBlur={() => markTouched("age")}
                            />
                            <Hint show={!!touched.age && !isAdult(formData.age)}>{t("whitelist.form.hints.ageMin")}</Hint>
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-2">{t("whitelist.form.labels.discord")}</label>
                            <input
                              type="text" required
                              className={`w-full px-4 py-3 glass rounded-lg focus:outline-none focus:ring-2 ${
                                touched.discord && !isValidDiscord(formData.discord) ? "focus:ring-rose-500" : "focus:ring-purple-500"
                              }`}
                              placeholder={t("whitelist.form.placeholders.discord") as string}
                              value={formData.discord}
                              onChange={(e) => setFormData({ ...formData, discord: e.target.value })}
                              onBlur={() => markTouched("discord")}
                            />
                            <Hint show={!!touched.discord && !isValidDiscord(formData.discord)}>{t("whitelist.form.hints.discordRequired")}</Hint>
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-medium mb-2">{t("whitelist.form.labels.email")}</label>
                          <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                              type="email" required
                              className={`w-full pl-10 pr-4 py-3 glass rounded-lg focus:outline-none focus:ring-2 ${
                                touched.email && !isValidEmail(formData.email) ? "focus:ring-rose-500" : "focus:ring-purple-500"
                              }`}
                              placeholder={t("whitelist.form.placeholders.email") as string}
                              value={formData.email}
                              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                              onBlur={() => markTouched("email")}
                            />
                          </div>
                          <Hint show={!!touched.email && !isValidEmail(formData.email)}>{t("whitelist.form.hints.emailInvalid")}</Hint>
                        </div>
                      </motion.div>
                    )}

                    {step === 2 && (
                      <motion.div
                        key="step2"
                        initial={{ opacity: 0, x: 40 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -40 }}
                        transition={{ duration: 0.3 }}
                        className="space-y-6"
                      >
                        <div>
                          <label className="block text-sm font-medium mb-2">{t("whitelist.form.labels.experience")}</label>
                          <textarea
                            className="w-full px-4 py-3 glass rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 min-h-[100px]"
                            placeholder={t("whitelist.form.placeholders.experience") as string}
                            value={formData.experience}
                            onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-2">{t("whitelist.form.labels.motivation")}</label>
                          <textarea
                            required
                            className={`w-full px-4 py-3 glass rounded-lg focus:outline-none focus:ring-2 ${
                              touched.motivation && !motivationLongEnough(formData.motivation) ? "focus:ring-rose-500" : "focus:ring-purple-500"
                            } min-h-[120px]`}
                            placeholder={t("whitelist.form.placeholders.motivation") as string}
                            value={formData.motivation}
                            onChange={(e) => setFormData({ ...formData, motivation: e.target.value })}
                            onBlur={() => markTouched("motivation")}
                          />
                          <Hint show={!!touched.motivation && !motivationLongEnough(formData.motivation)}>
                            {t("whitelist.form.hints.motivationMin")}
                          </Hint>
                        </div>
                      </motion.div>
                    )}

                    {step === 3 && (
                      <motion.div
                        key="step3"
                        initial={{ opacity: 0, x: 40 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -40 }}
                        transition={{ duration: 0.3 }}
                        className="space-y-6"
                      >
                        <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                          <h3 className="font-semibold mb-3">{t("whitelist.summary.title")}</h3>
                          <ul className="text-sm text-gray-300 space-y-1">
                            <li><strong>{t("whitelist.summary.name")} </strong>{formData.name || "—"}</li>
                            <li><strong>{t("whitelist.summary.age")} </strong>{formData.age || "—"}</li>
                            <li><strong>{t("whitelist.summary.discord")} </strong>{formData.discord || "—"}</li>
                            <li><strong>{t("whitelist.summary.email")} </strong>{formData.email || "—"}</li>
                          </ul>
                        </div>
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox" id="rules" required
                            className="w-5 h-5 rounded text-purple-500"
                            checked={formData.rules}
                            onChange={(e) => setFormData({ ...formData, rules: e.target.checked })}
                          />
                          <label htmlFor="rules" className="text-sm">{t("whitelist.confirm.label")}</label>
                        </div>
                        {!step3Valid && (
                          <p className="text-xs text-rose-300/90">{t("whitelist.confirm.requiredNotice")}</p>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Navigation */}
                  <div className="flex justify-between items-center">
                    {step > 1 ? (
                      <button
                        type="button"
                        onClick={prevStep}
                        className="inline-flex items-center gap-2 text-sm px-4 py-2 rounded-lg border bg-white/5 border-white/10 hover:border-white/20"
                      >
                        <ChevronLeft className="w-4 h-4" /> {t("whitelist.nav.prev")}
                      </button>
                    ) : <span />}

                    {step < totalSteps ? (
                      <button
                        type="button"
                        onClick={() => {
                          if (step === 1) setTouched(t => ({ ...t, name: true, age: true, discord: true, email: true }))
                          if (step === 2) setTouched(t => ({ ...t, motivation: true }))
                          if (canNext) nextStep()
                        }}
                        disabled={!canNext}
                        className={`inline-flex items-center gap-2 text-sm px-4 py-2 rounded-lg border transition ${
                          canNext
                            ? "bg-white/5 border-white/10 hover:border-white/20"
                            : "bg-white/5 border-white/10 opacity-60 cursor-not-allowed"
                        }`}
                        aria-disabled={!canNext}
                      >
                        {t("whitelist.nav.next")} <ChevronRight className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        type="submit"
                        disabled={!canSubmit || loading}
                        className={`px-8 py-4 rounded-xl font-semibold flex items-center gap-2 transition ${
                          canSubmit && !loading
                            ? "bg-gradient-to-r from-purple-600 to-blue-600"
                            : "bg-white/10 opacity-60 cursor-not-allowed"
                        }`}
                        aria-disabled={!canSubmit || loading}
                      >
                        {loading
                          ? <motion.div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                          : (<><Send className="w-5 h-5" /> {t("whitelist.submit")}</>)}
                      </button>
                    )}
                  </div>
                </form>
              ) : (
                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-12">
                  <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Check className="w-10 h-10 text-emerald-400" />
                  </div>
                  <h3 className="text-2xl font-bold mb-2">{t("whitelist.success.title")}</h3>
                  <p className="text-gray-400">{t("whitelist.success.desc")}</p>
                </motion.div>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  )
}
