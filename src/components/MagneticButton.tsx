"use client"

import { useRef, useState } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'

interface MagneticButtonProps {
  children: React.ReactNode
  className?: string
  onClick?: () => void
  href?: string
}

export default function MagneticButton({ 
  children, 
  className = "", 
  onClick, 
  href 
}: MagneticButtonProps) {
  const ref = useRef<HTMLElement>(null)
  const [hover, setHover] = useState(false)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 150, damping: 15 })
  const sy = useSpring(my, { stiffness: 150, damping: 15 })

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const x = e.clientX - (rect.left + rect.width / 2)
    const y = e.clientY - (rect.top + rect.height / 2)
    mx.set(x * 0.2)
    my.set(y * 0.2)
  }

  const handleMouseLeave = () => {
    mx.set(0)
    my.set(0)
    setHover(false)
  }

  const Component = href ? motion.a : motion.button

  return (
    <Component
      ref={ref as any}
      href={href}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={handleMouseLeave}
      style={{ x: sx, y: sy }}
      className={`relative overflow-hidden transition-all ${className}`}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
    >
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-purple-600/20 to-blue-600/20"
        initial={{ x: "-100%" }}
        animate={{ x: hover ? "0%" : "-100%" }}
        transition={{ duration: 0.3 }}
      />
      {children}
    </Component>
  )
}