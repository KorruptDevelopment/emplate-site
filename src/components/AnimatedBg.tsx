"use client"

import { motion } from 'framer-motion'

export default function AnimatedBg() {
  return (
    <div className="fixed inset-0 -z-50 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-purple-900/20 via-transparent to-blue-900/20 animate-pulse" />
      <motion.div
        className="absolute -top-1/2 -left-1/2 w-[200%] h-[200%] opacity-30"
        animate={{
          background: [
            "radial-gradient(circle at 20% 80%, #8b5cf6 0%, transparent 50%)",
            "radial-gradient(circle at 80% 20%, #3b82f6 0%, transparent 50%)",
            "radial-gradient(circle at 40% 60%, #8b5cf6 0%, transparent 50%)",
          ],
        }}
        transition={{ duration: 10, repeat: Infinity, repeatType: "reverse" }}
      />
    </div>
  )
}