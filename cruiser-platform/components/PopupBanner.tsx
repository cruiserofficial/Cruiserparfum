'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, X } from 'lucide-react'

interface PopupConfig {
  imageUrl: string
  title?: string
  subtitle?: string
  linkUrl?: string
  buttonText?: string
}

const DISMISS_KEY = 'cruiser_popup_dismissed'
const EASE = [0.22, 1, 0.36, 1] as const

// Fixed positions so server and client render the same sparkles.
const SPARKLES = [
  { left: '6%', top: '12%', size: 6, delay: 0.2 },
  { left: '92%', top: '8%', size: 8, delay: 0.9 },
  { left: '96%', top: '58%', size: 5, delay: 1.6 },
  { left: '3%', top: '70%', size: 7, delay: 2.1 },
  { left: '50%', top: '-3%', size: 5, delay: 1.2 },
  { left: '80%', top: '98%', size: 6, delay: 0.5 },
]

export function PopupBanner() {
  const pathname = usePathname()
  const reduce = useReducedMotion()
  const [popup, setPopup] = useState<PopupConfig | null>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (sessionStorage.getItem(DISMISS_KEY)) return

    let timer: ReturnType<typeof setTimeout> | undefined
    fetch('/api/popup')
      .then((r) => r.json())
      .then((data: { popup: PopupConfig | null }) => {
        if (data.popup) {
          setPopup(data.popup)
          timer = setTimeout(() => setVisible(true), 900)
        }
      })
      .catch(() => {})
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (!visible) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && dismiss()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [visible])

  function dismiss() {
    setVisible(false)
    sessionStorage.setItem(DISMISS_KEY, '1')
  }

  if (pathname?.startsWith('/admin') || !popup) return null

  const hasText = Boolean(popup.title || popup.subtitle || popup.buttonText)

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="popup"
          className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.3, delay: 0.1 } }}
          onClick={dismiss}
          role="dialog"
          aria-modal="true"
          aria-label={popup.title ?? 'Promo CRUISER'}
        >
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-[#0f0c08]/75 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          />
          {/* Warm glow behind the card */}
          <motion.div
            aria-hidden
            className="pointer-events-none absolute h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(201,168,76,0.35),transparent_65%)] blur-2xl"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={{ duration: 0.9, ease: EASE }}
          />

          <motion.div
            className="relative w-full max-w-md"
            style={{ perspective: 1000 }}
            onClick={(e) => e.stopPropagation()}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 60, scale: 0.86, rotateX: 12 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 30, scale: 0.92, transition: { duration: 0.3, ease: EASE } }}
            transition={{ type: 'spring', stiffness: 170, damping: 20, mass: 0.9 }}
          >
            {/* Sparkles */}
            {!reduce &&
              SPARKLES.map((s, i) => (
                <motion.span
                  key={i}
                  aria-hidden
                  className="pointer-events-none absolute z-20 rotate-45 bg-gold-light shadow-[0_0_10px_rgba(201,168,76,0.9)]"
                  style={{ left: s.left, top: s.top, width: s.size, height: s.size }}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: [0, 1, 0], scale: [0, 1.2, 0], y: [0, -10, -18] }}
                  transition={{ duration: 2.4, delay: 0.6 + s.delay, repeat: Infinity, repeatDelay: 1.4 }}
                />
              ))}

            {/* Rotating gold border */}
            <div className="relative overflow-hidden rounded-2xl p-[1.5px] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.7)]">
              {!reduce && (
                <motion.div
                  aria-hidden
                  className="absolute -inset-[60%] bg-[conic-gradient(from_0deg,transparent_0deg,rgba(201,168,76,0.95)_60deg,transparent_120deg,transparent_180deg,rgba(201,168,76,0.6)_240deg,transparent_300deg)]"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 6, ease: 'linear', repeat: Infinity }}
                />
              )}
              <div className="relative overflow-hidden rounded-[14px] bg-[#fbf8f3]">
                {/* Image: zooms in on open, then a shine passes over it */}
                <div className="relative overflow-hidden">
                  <motion.img
                    src={popup.imageUrl}
                    alt={popup.title ?? 'Promo CRUISER'}
                    className="block h-auto w-full"
                    initial={reduce ? false : { scale: 1.18, filter: 'blur(6px)' }}
                    animate={{ scale: 1, filter: 'blur(0px)' }}
                    transition={{ duration: 1.1, ease: EASE }}
                  />
                  {!reduce && (
                    <motion.div
                      aria-hidden
                      className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/45 to-transparent"
                      style={{ skewX: -20 }}
                      initial={{ left: '-50%' }}
                      animate={{ left: '150%' }}
                      transition={{ duration: 1.3, delay: 0.9, ease: 'easeInOut', repeat: Infinity, repeatDelay: 3.5 }}
                    />
                  )}
                </div>

                {hasText && (
                  <motion.div
                    className="space-y-3 p-6 text-center"
                    initial="hidden"
                    animate="show"
                    variants={{ show: { transition: { staggerChildren: 0.1, delayChildren: 0.35 } } }}
                  >
                    {popup.title && (
                      <motion.h3
                        variants={item}
                        className="font-display text-2xl leading-tight text-[#1c1813]"
                      >
                        {popup.title}
                      </motion.h3>
                    )}
                    {popup.subtitle && (
                      <motion.p variants={item} className="font-sans text-sm text-[#1c1813]/60">
                        {popup.subtitle}
                      </motion.p>
                    )}
                    {popup.buttonText && (
                      <motion.div variants={item} className="pt-1">
                        <Link
                          href={popup.linkUrl || '/shop'}
                          onClick={dismiss}
                          className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-[#1c1813] px-7 py-3.5 font-sans text-sm font-semibold text-[#fbf8f3] shadow-[0_10px_24px_-8px_rgba(28,24,19,0.6)] transition-transform hover:-translate-y-0.5"
                        >
                          <span
                            aria-hidden
                            className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-[rgba(201,168,76,0.45)] to-transparent transition-transform duration-700 group-hover:translate-x-full"
                          />
                          <span className="relative">{popup.buttonText}</span>
                          <ArrowRight size={16} className="relative transition-transform group-hover:translate-x-1" />
                        </Link>
                      </motion.div>
                    )}
                  </motion.div>
                )}
              </div>
            </div>

            {/* Close */}
            <motion.button
              onClick={dismiss}
              aria-label="Tutup"
              className="absolute -right-3 -top-3 z-30 flex h-9 w-9 items-center justify-center rounded-full border border-[rgba(201,168,76,0.6)] bg-[#1c1813] text-[#fbf8f3] shadow-lg"
              initial={{ scale: 0, rotate: -90 }}
              animate={{ scale: 1, rotate: 0, transition: { type: 'spring', stiffness: 300, damping: 18, delay: 0.45 } }}
              whileHover={{ rotate: 90, scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 300, damping: 18 }}
            >
              <X size={16} />
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

const item = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
}
