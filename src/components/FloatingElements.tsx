"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"

type Blob = { left: number; top: number; delay: number; duration: number }

export default function FloatingElements() {
  const [blobs, setBlobs] = useState<Blob[]>([])

  useEffect(() => {
    const count = 5
    const generated: Blob[] = Array.from({ length: count }, (_, i) => ({
      left: 10 + Math.random() * 80,
      top: 10 + Math.random() * 80,
      delay: i * 2,
      duration: 20 + i * 5,
    }))
    setBlobs(generated)
  }, [])

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none -z-40" aria-hidden>
      {blobs.map((b, i) => (
        <motion.div
          key={i}
          className="absolute w-64 h-64 rounded-full bg-gradient-to-br from-purple-500/10 to-blue-500/10 blur-3xl"
          style={{ left: `${b.left}%`, top: `${b.top}%` }}
          animate={{ x: [0, 100, 0], y: [0, -100, 0] }}
          transition={{ duration: b.duration, repeat: Infinity, ease: "linear", delay: b.delay }}
        />
      ))}
    </div>
  )
}
