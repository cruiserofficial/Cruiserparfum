'use client'

import { useRef, useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ChevronDown } from 'lucide-react'

interface ParticleData {
  size: number
  left: number
  dur: number
  delay: number
  opacity: number
  yRange: number
  xRange: number
}

function formatRp(n: number) {
  return 'Rp' + n.toLocaleString('id-ID')
}

export function HeroSection({
  startingPrice,
  maxDiscount = 0,
  totalSold = 0,
}: {
  startingPrice?: number
  maxDiscount?: number
  /** Real units sold (website + recorded offline sales). */
  totalSold?: number
}) {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '30%'])
  const opacity = useTransform(scrollYProgress, [0, 0.7], [1, 0])

  return (
    <section ref={ref} className="dark-section relative min-h-[92svh] pt-24 flex items-center justify-center overflow-hidden bg-obsidian">
      {/* Parallax background */}
      <motion.div style={{ y }} className="absolute inset-0">
        <Image
          src="/images/hero-banner.png"
          alt="CRUISER — Eternity, Noctis, Liberea"
          fill
          priority
          className="object-cover object-center"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-obsidian/70 via-obsidian/45 to-obsidian" />
        {/* Soft dark halo behind the wordmark keeps the text readable over the bottles */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 55% 45% at 50% 48%, rgba(8,8,8,0.78) 0%, rgba(8,8,8,0.45) 55%, transparent 100%)',
          }}
        />
      </motion.div>

      {/* Gold particles */}
      <Particles />

      {/* Content */}
      <motion.div
        style={{ opacity }}
        className="relative z-10 text-center px-6 max-w-4xl mx-auto"
      >
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.8 }}
          className="font-sans text-xs tracking-[0.12em] uppercase text-gold/80 mb-8"
        >
          est. 2026 &nbsp;·&nbsp; Extrait De Parfum
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 1, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="font-logo text-[clamp(4rem,15vw,10rem)] leading-none tracking-[0.15em] mb-6"
        >
          {['C', 'R', 'U', 'I', 'S', 'E', 'R'].map((letter, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, y: 60 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + i * 0.06, duration: 0.8 }}
              className="inline-block text-gold-gradient drop-shadow-[0_4px_24px_rgba(0,0,0,0.6)]"
            >
              {letter}
            </motion.span>
          ))}
        </motion.h1>

        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 1.1, duration: 0.8 }}
          className="ornament"
        >
          <span className="text-gold">◆</span>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.3, duration: 0.8 }}
          className="font-sans text-base md:text-xl text-cream/90 max-w-xl mx-auto leading-relaxed drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)]"
        >
          Parfum Extrait De Parfum dengan konsentrasi tertinggi — wangi pekat yang dirancang tahan 12–24 jam.
        </motion.p>

        {startingPrice ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 1.45, duration: 0.6 }}
            className="mt-6 mb-10 inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-gold/30 bg-black/40 px-4 py-2 backdrop-blur-md"
          >
            <span className="font-sans text-sm text-cream/80">Mulai</span>
            <span className="font-sans text-base font-bold text-gold-light">{formatRp(startingPrice)}</span>
            {maxDiscount > 0 && (
              <span className="rounded-full bg-red-600 px-2.5 py-0.5 font-sans text-xs font-bold text-white">
                Hemat s.d. {maxDiscount}%
              </span>
            )}
            {totalSold > 0 && (
              <>
                <span className="hidden sm:block h-4 w-px bg-cream/25" aria-hidden />
                <span className="font-sans text-sm text-cream/90">
                  <span className="font-bold text-gold-light">{totalSold.toLocaleString('id-ID')}+</span> botol terjual
                </span>
              </>
            )}
          </motion.div>
        ) : (
          <div className="mb-10" />
        )}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.5, duration: 0.8 }}
          className="flex flex-col sm:flex-row gap-4 justify-center"
        >
          <Link href="/shop" className="btn-luxury">
            Belanja Sekarang
          </Link>
          <Link href="/#cari-aroma" className="btn-luxury-outline backdrop-blur-sm bg-obsidian/30">
            Bantu Pilih Aroma
          </Link>
        </motion.div>

        <motion.ul
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.8, duration: 0.8 }}
          className="mt-10 grid grid-cols-2 gap-y-2 sm:flex sm:flex-wrap sm:items-center sm:justify-center sm:gap-x-6 font-sans text-[10px] tracking-[0.12em] uppercase text-cream/70"
        >
          {['Extrait De Parfum', '50 ML', 'Kemasan Premium', '100% Original'].map((item, i) => (
            <li key={item} className="flex items-center justify-center gap-6">
              {i > 0 && <span className="hidden sm:inline text-gold/50" aria-hidden>◆</span>}
              {item}
            </li>
          ))}
        </motion.ul>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 0.8 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 hidden md:flex flex-col items-center gap-2"
      >
        <span className="font-sans text-[10px] tracking-[0.12em] uppercase text-cream/50">Scroll</span>
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
        >
          <ChevronDown size={16} className="text-cream/50" />
        </motion.div>
      </motion.div>
    </section>
  )
}

function Particles() {
  const [particles, setParticles] = useState<ParticleData[]>([])

  useEffect(() => {
    setParticles(
      Array.from({ length: 40 }, () => ({
        size: 1 + Math.random() * 2.5,
        left: Math.random() * 100,
        dur: 10 + Math.random() * 15,
        delay: Math.random() * 10,
        opacity: 0.1 + Math.random() * 0.5,
        yRange: 400 + Math.random() * 300,
        xRange: (Math.random() - 0.5) * 60,
      })),
    )
  }, [])

  if (particles.length === 0) return null

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {particles.map((p, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full bg-gold"
          style={{ width: p.size, height: p.size, left: `${p.left}%`, bottom: '-4px', opacity: p.opacity }}
          animate={{ y: [0, -p.yRange], x: [p.xRange], opacity: [p.opacity, 0] }}
          transition={{ duration: p.dur, delay: p.delay, repeat: Infinity, ease: 'linear' }}
        />
      ))}
    </div>
  )
}
