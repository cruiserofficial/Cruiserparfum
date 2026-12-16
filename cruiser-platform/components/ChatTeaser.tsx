'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'

const SEEN_KEY = 'cruiser_chat_teaser_seen'
const SHOW_AFTER_MS = 9000
const HIDE_AFTER_MS = 14000

function launcher() {
  return document.querySelector<HTMLElement>('.chaport-launcher-button')
}

function chatIsOpen() {
  const c = document.querySelector('.chaport-container')
  return !!c && !c.classList.contains('chaport-collapsed')
}

/** A small speech bubble next to the live-chat button, shown once per visit. */
export function ChatTeaser() {
  const pathname = usePathname()
  const [show, setShow] = useState(false)
  const hidden = pathname?.startsWith('/admin') || pathname?.startsWith('/checkout')

  useEffect(() => {
    if (hidden || sessionStorage.getItem(SEEN_KEY)) return
    let hideTimer: ReturnType<typeof setTimeout> | undefined
    const showTimer = setTimeout(() => {
      // The chat script may not have loaded (blocked, offline); then stay quiet.
      if (!launcher() || chatIsOpen()) return
      setShow(true)
      sessionStorage.setItem(SEEN_KEY, '1')
      hideTimer = setTimeout(() => setShow(false), HIDE_AFTER_MS)
    }, SHOW_AFTER_MS)
    return () => {
      clearTimeout(showTimer)
      clearTimeout(hideTimer)
    }
  }, [hidden])

  useEffect(() => {
    if (!show) return
    // Hide as soon as the visitor opens the chat themselves.
    const onClick = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest?.('.chaport-container')) setShow(false)
    }
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [show])

  if (hidden) return null

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed bottom-[92px] right-5 z-[90] w-[250px] origin-bottom-right"
          initial={{ opacity: 0, scale: 0.6, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.7, y: 12, transition: { duration: 0.2 } }}
          transition={{ type: 'spring', stiffness: 260, damping: 20 }}
        >
          <button
            type="button"
            onClick={() => {
              setShow(false)
              launcher()?.click()
            }}
            className="relative w-full rounded-2xl rounded-br-md border border-gold/30 bg-white px-4 py-3 pr-8 text-left shadow-[0_14px_34px_-10px_rgba(28,24,19,0.35)] transition-transform hover:-translate-y-0.5"
          >
            <span className="mb-0.5 flex items-center gap-1.5 font-sans text-[11px] font-semibold text-gold">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              Tim CRUISER siap bantu
            </span>
            <span className="block font-sans text-sm leading-snug text-[#1c1813]">
              Bingung pilih aroma? <motion.span className="inline-block origin-[70%_70%]" animate={{ rotate: [0, 18, -8, 14, 0] }} transition={{ duration: 1.2, delay: 0.4, repeat: 2, repeatDelay: 1 }}>👋</motion.span>
              <br />
              <span className="text-[#1c1813]/60">Chat kami, kami bantu pilihkan.</span>
            </span>
            {/* Tail pointing at the chat button */}
            <span className="absolute -bottom-[7px] right-5 h-3.5 w-3.5 rotate-45 border-b border-r border-gold/30 bg-white" />
          </button>
          <button
            type="button"
            aria-label="Tutup"
            onClick={() => setShow(false)}
            className="absolute right-2 top-2 rounded-full p-1 text-[#1c1813]/40 transition-colors hover:bg-black/5 hover:text-[#1c1813]"
          >
            <X size={13} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
