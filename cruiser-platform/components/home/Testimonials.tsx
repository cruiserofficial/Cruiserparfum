'use client'

import { motion } from 'framer-motion'
import { Star, PackageCheck, RefreshCcw, MessageCircle, Sparkles } from 'lucide-react'

export interface HomeReview {
  id: string
  customerName: string
  rating: number
  title: string | null
  body: string
  productName: string
  productSlug: string
  createdAt: string
}

export interface ReviewStats {
  count: number
  average: number
}

interface Props {
  reviews: HomeReview[]
  stats: ReviewStats
}

const ACCENT: Record<string, string> = {
  eternity: '#8B9E6A',
  noctis: '#7A1A45',
  liberea: '#1A5F8A',
}

const EASE = [0.25, 0.46, 0.45, 0.94] as const

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5" aria-label={`${rating} dari 5 bintang`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} size={14} className={i < rating ? 'text-gold fill-gold' : 'text-gold/20'} />
      ))}
    </div>
  )
}

/** Shows a first name plus the initial of the last name, e.g. "Rina A." */
function displayName(full: string) {
  const parts = full.trim().split(/\s+/)
  if (parts.length === 1) return parts[0]
  return `${parts[0]} ${parts[parts.length - 1][0].toUpperCase()}.`
}

function Header({ label, title, subtitle }: { label: string; title: string; subtitle: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.5 }}
      transition={{ duration: 0.8, ease: EASE }}
      className="text-center mb-16"
    >
      <p className="label-gold mx-auto w-fit mb-6">{label}</p>
      <h2 className="font-display text-[clamp(2rem,5vw,3.5rem)] text-cream mb-4">{title}</h2>
      <p className="font-serif text-cream/55 text-lg">{subtitle}</p>
      <div className="ornament mt-8">
        <span className="text-gold text-xs">◆</span>
      </div>
    </motion.div>
  )
}

const PROMISES = [
  {
    icon: PackageCheck,
    title: 'Dikemas dengan Hati-hati',
    text: 'Setiap botol dibungkus aman dalam kemasan premium sebelum dikirim.',
  },
  {
    icon: RefreshCcw,
    title: 'Garansi Barang Rusak',
    text: 'Produk rusak atau tidak sesuai pesanan? Bisa diretur maksimal 7 hari setelah diterima.',
  },
  {
    icon: MessageCircle,
    title: 'Admin Siap Membantu',
    text: 'Bingung pilih aroma? Tanya kami, kami bantu carikan yang paling cocok.',
  },
  {
    icon: Sparkles,
    title: 'Review Jujur',
    text: 'Sudah beli? Tulis review dari halaman Pesanan Saya, ulasanmu tampil di sini.',
  },
]

export function Testimonials({ reviews, stats }: Props) {
  // No real reviews yet: show what the store promises instead of made-up quotes.
  if (reviews.length === 0) {
    return (
      <section className="py-24 md:py-32 bg-obsidian-2" id="testimonials">
        <div className="container max-w-7xl mx-auto px-6">
          <Header label="Our Promise" title="Janji Kami untuk Kamu" subtitle="Belanja parfum premium tanpa rasa ragu." />
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
            {PROMISES.map(({ icon: Icon, title, text }, i) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.7, delay: i * 0.08, ease: EASE }}
                className="glass p-7 flex flex-col gap-4 hover:border-gold/25 transition-colors duration-500"
              >
                <Icon size={22} className="text-gold" strokeWidth={1.5} />
                <p className="font-sans text-xs font-semibold tracking-[0.2em] uppercase text-cream">{title}</p>
                <p className="font-serif text-cream/60 text-base leading-relaxed">{text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    )
  }

  const showStats = stats.count >= 3

  return (
    <section className="py-24 md:py-32 bg-obsidian-2" id="testimonials">
      <div className="container max-w-7xl mx-auto px-6">
        <Header label="Reviews" title="Yang Mereka Rasakan" subtitle="Ulasan asli dari pelanggan CRUISER." />

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mb-16">
          {reviews.map((review, i) => {
            const color = ACCENT[review.productSlug] ?? '#C9A84C'
            return (
              <motion.figure
                key={review.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.7, delay: (i % 3) * 0.1, ease: EASE }}
                className="glass p-7 flex flex-col gap-4 relative overflow-hidden"
              >
                <span className="absolute left-0 top-0 bottom-0 w-px" style={{ backgroundColor: color }} />
                <StarRating rating={review.rating} />
                {review.title && (
                  <p className="font-sans text-sm font-semibold text-cream">{review.title}</p>
                )}
                <blockquote className="font-serif text-cream/70 text-base leading-relaxed flex-1">
                  &ldquo;{review.body}&rdquo;
                </blockquote>
                <figcaption className="flex items-center gap-3 pt-3 border-t border-white/[0.06]">
                  <span
                    className="w-10 h-10 rounded-full flex items-center justify-center font-sans font-semibold text-sm text-cream"
                    style={{ backgroundColor: color }}
                  >
                    {review.customerName.trim()[0]?.toUpperCase() ?? '•'}
                  </span>
                  <span>
                    <span className="block font-sans text-xs font-semibold text-cream">
                      {displayName(review.customerName)}
                    </span>
                    <span className="block font-sans text-[10px] text-cream/40 tracking-widest uppercase">
                      {review.productName} · Pembeli terverifikasi
                    </span>
                  </span>
                </figcaption>
              </motion.figure>
            )
          })}
        </div>

        {showStats && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.7, ease: EASE }}
            className="glass-gold flex flex-wrap justify-center divide-x divide-gold/20"
          >
            <div className="flex-1 min-w-[140px] text-center py-8 px-6">
              <p className="font-display text-3xl text-gold mb-1">{stats.average.toFixed(1)}★</p>
              <p className="font-sans text-[10px] tracking-[0.25em] uppercase text-cream/40">Rata-rata Rating</p>
            </div>
            <div className="flex-1 min-w-[140px] text-center py-8 px-6">
              <p className="font-display text-3xl text-gold mb-1">{stats.count}</p>
              <p className="font-sans text-[10px] tracking-[0.25em] uppercase text-cream/40">Ulasan Pembeli</p>
            </div>
          </motion.div>
        )}
      </div>
    </section>
  )
}
