'use client'

import { useMemo, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, ArrowUpRight, Check, Clock, Droplets, ShoppingBag, Sparkles, SprayCan } from 'lucide-react'
import type { Product } from '@/types'
import { formatPrice } from '@/lib/utils'
import { useCartStore } from '@/features/cart/cartStore'
import { ProductCard } from '@/components/shop/ProductCard'
import { discountPct, dnaLabel, moodImage, primaryImage, scentTags, topNotes } from '@/lib/scent'
import toast from 'react-hot-toast'

interface Props {
  products: Product[]
}

const EASE = [0.25, 0.46, 0.45, 0.94] as const

function isBundle(p: Product) {
  return p.slug.includes('bundle') || p.name.toLowerCase().includes('bundle')
}

function useAddToCart() {
  const { addItem, openCart } = useCartStore()
  return (p: Product) => {
    if (p.stock <= 0) return
    addItem({
      id: p.id,
      productId: p.id,
      name: p.name,
      slug: p.slug,
      price: p.price,
      imageUrl: primaryImage(p),
      stock: p.stock,
    })
    toast.success(`${p.name} masuk keranjang`)
    openCart()
  }
}

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  action,
  center,
}: {
  eyebrow: string
  title: React.ReactNode
  subtitle?: string
  action?: { href: string; label: string }
  center?: boolean
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.6 }}
      transition={{ duration: 0.7, ease: EASE }}
      className={
        center
          ? 'text-center mb-10 md:mb-14'
          : 'flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10 md:mb-12'
      }
    >
      <div className={center ? 'mx-auto max-w-2xl' : 'max-w-2xl'}>
        <p className={center ? 'eyebrow mb-3 justify-center' : 'eyebrow mb-3'}>{eyebrow}</p>
        <h2 className="font-display text-[clamp(1.9rem,4vw,3rem)] leading-[1.1] text-cream">{title}</h2>
        {subtitle && <p className="font-sans text-sm md:text-base text-cream/60 mt-3 leading-relaxed">{subtitle}</p>}
      </div>
      {action && (
        <Link
          href={action.href}
          className="group inline-flex flex-shrink-0 items-center gap-2 font-sans text-sm font-semibold text-cream/70 hover:text-gold transition-colors"
        >
          {action.label}
          <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
        </Link>
      )}
    </motion.div>
  )
}

/* ── 1. Scent tiles: one per scent, however many there are ─────────────── */

function ScentTiles({ scents }: { scents: Product[] }) {
  if (scents.length === 0) return null
  const cols =
    scents.length >= 4 ? 'md:grid-cols-2 lg:grid-cols-4' : scents.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3'

  return (
    <section className="py-20 md:py-28" id="scents">
      <div className="container max-w-7xl mx-auto px-4 sm:px-6">
        <SectionHeader
          eyebrow="Kenali Karakternya"
          title={
            <>
              Setiap Wangi, <span className="text-gold">Punya Cerita</span>
            </>
          }
          subtitle="Dari segar yang bikin semangat sampai hangat yang bikin orang betah di dekatmu — pilih yang paling kamu banget."
          action={{ href: '/shop', label: 'Lihat semua aroma' }}
        />

        <div className={`grid grid-cols-1 ${cols} gap-4 md:gap-6`}>
          {scents.map((p, i) => {
            const accent = p.colorAccent ?? '#C9A84C'
            const notes = topNotes(p)
            const off = discountPct(p)
            return (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.8, delay: (i % 4) * 0.1, ease: EASE }}
              >
                <Link
                  href={`/products/${p.slug}`}
                  className="dark-section group relative block aspect-[5/4] md:aspect-[3/4] overflow-hidden rounded-2xl"
                >
                  <Image
                    src={moodImage(p)}
                    alt={`${p.name} — kemasan dan botol`}
                    fill
                    className="object-cover object-right md:object-center transition-transform duration-[1400ms] ease-out group-hover:scale-110"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
                  <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 via-45% to-transparent md:hidden" />
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 mix-blend-soft-light"
                    style={{ backgroundColor: accent }}
                  />

                  {off > 0 && (
                    <span className="absolute top-4 left-4 rounded-full bg-red-600 px-2.5 py-1 font-sans text-[11px] font-bold text-white">
                      -{off}%
                    </span>
                  )}

                  <div className="absolute inset-x-0 bottom-0 p-6 md:p-7">
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {scentTags(p)
                        .slice(0, 3)
                        .map((t) => (
                          <span
                            key={t}
                            className="rounded-full bg-white/15 px-2.5 py-1 font-sans text-[11px] text-white backdrop-blur-sm"
                          >
                            {dnaLabel(t)}
                          </span>
                        ))}
                    </div>
                    <h3 className="font-display text-3xl md:text-4xl text-cream">{p.name}</h3>
                    {p.tagline && <p className="font-sans text-sm text-cream/80 mt-1">{p.tagline}</p>}
                    {notes.length > 0 && (
                      <p className="font-sans text-xs text-cream/65 mt-3">
                        <span className="text-cream/45">Notes: </span>
                        {notes.join(' · ')}
                      </p>
                    )}
                    <div className="flex items-end justify-between mt-4">
                      <div>
                        <span className="font-sans text-lg font-semibold text-cream">{formatPrice(p.price)}</span>
                        {off > 0 && (
                          <span className="ml-2 font-sans text-xs text-cream/45 line-through">
                            {formatPrice(p.comparePrice!)}
                          </span>
                        )}
                      </div>
                      <span className="w-10 h-10 rounded-full bg-cream text-ink flex items-center justify-center transition-transform duration-500 group-hover:rotate-45">
                        <ArrowUpRight size={18} />
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/* ── 2. Scent finder: pick what you like, get a match ───────────────────── */

function ScentFinder({ scents }: { scents: Product[] }) {
  const addToCart = useAddToCart()
  const [picked, setPicked] = useState<string[]>([])

  // Every scent tag in the catalogue becomes an option — new scents bring their own.
  const options = useMemo(() => {
    const seen = new Map<string, string>()
    for (const p of scents)
      for (const t of scentTags(p)) if (!seen.has(t.toLowerCase())) seen.set(t.toLowerCase(), t)
    return [...seen.values()]
  }, [scents])

  const ranked = useMemo(() => {
    if (picked.length === 0) return []
    const wanted = picked.map((x) => x.toLowerCase())
    return scents
      .map((p) => ({ p, hits: scentTags(p).filter((t) => wanted.includes(t.toLowerCase())) }))
      .filter((r) => r.hits.length > 0)
      .sort((a, b) => b.hits.length - a.hits.length || a.p.sortOrder - b.p.sortOrder)
      .slice(0, 2)
  }, [picked, scents])

  if (scents.length < 2 || options.length < 2) return null

  function toggle(tag: string) {
    setPicked((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag].slice(-3)))
  }

  return (
    <section className="pb-20 md:pb-28 scroll-mt-28" id="cari-aroma">
      <div className="container max-w-7xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.8, ease: EASE }}
          className="card overflow-hidden"
        >
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.15fr]">
            <div className="p-7 md:p-10 bg-obsidian-2/60 border-b lg:border-b-0 lg:border-r border-cream/[0.06]">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gold/10 px-3 py-1 font-sans text-xs font-semibold text-gold mb-4">
                <Sparkles size={13} /> Bantu Pilih Aroma
              </span>
              <h2 className="font-display text-2xl md:text-3xl text-cream leading-tight">
                Bingung mulai dari mana? Pilih wangi yang kamu suka.
              </h2>
              <p className="font-sans text-sm text-cream/60 mt-3 mb-7">
                Pilih 1–3 karakter, kami tunjukkan aroma CRUISER yang paling cocok buat kamu.
              </p>
              <div className="flex flex-wrap gap-2">
                {options.map((tag) => {
                  const on = picked.includes(tag)
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggle(tag)}
                      aria-pressed={on}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 font-sans text-sm transition-all duration-200 ${
                        on
                          ? 'border-ink bg-ink text-ivory shadow-card'
                          : 'border-cream/15 bg-obsidian-3 text-cream/75 hover:border-gold/50 hover:text-cream'
                      }`}
                    >
                      {on && <Check size={14} />}
                      {dnaLabel(tag)}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="p-7 md:p-10 min-h-[280px] flex flex-col justify-center">
              <AnimatePresence mode="wait">
                {ranked.length === 0 ? (
                  <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center">
                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gold/10 text-gold">
                      <Droplets size={24} />
                    </div>
                    <p className="font-sans text-sm text-cream/60">Rekomendasi aromamu akan muncul di sini.</p>
                  </motion.div>
                ) : (
                  <motion.div
                    key={ranked.map((r) => r.p.id).join()}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-4"
                  >
                    {ranked.map(({ p, hits }, i) => (
                      <div
                        key={p.id}
                        className={`flex gap-4 rounded-xl border p-3 sm:p-4 ${
                          i === 0 ? 'border-gold/40 bg-gold/[0.04]' : 'border-cream/10'
                        }`}
                      >
                        <Link
                          href={`/products/${p.slug}`}
                          className="relative h-28 w-24 sm:h-32 sm:w-28 flex-shrink-0 overflow-hidden rounded-lg bg-obsidian-2"
                        >
                          <Image src={primaryImage(p)} alt={p.name} fill className="object-cover" sizes="112px" />
                        </Link>
                        <div className="min-w-0 flex-1">
                          <p className="font-sans text-[11px] font-semibold text-gold">
                            {i === 0 ? 'Paling cocok untukmu' : 'Kamu juga bakal suka'}
                          </p>
                          <Link href={`/products/${p.slug}`} className="font-display text-xl text-cream hover:text-gold transition-colors">
                            {p.name}
                          </Link>
                          <p className="font-sans text-xs text-cream/60 mt-0.5">Cocok karena: {hits.map(dnaLabel).join(', ')}</p>
                          {topNotes(p).length > 0 && (
                            <p className="font-sans text-xs text-cream/50 mt-1 truncate">Notes: {topNotes(p).join(' · ')}</p>
                          )}
                          <div className="mt-3 flex flex-wrap items-center gap-3">
                            <span className="font-sans text-base font-semibold text-cream">{formatPrice(p.price)}</span>
                            <button
                              type="button"
                              onClick={() => addToCart(p)}
                              disabled={p.stock <= 0}
                              className="btn-ink !px-4 !py-2 !text-xs inline-flex items-center gap-1.5 disabled:opacity-40"
                            >
                              <ShoppingBag size={13} />
                              {p.stock <= 0 ? (
                                'Stok habis'
                              ) : (
                                <>
                                  <span className="sm:hidden">Keranjang</span>
                                  <span className="hidden sm:inline">Tambah ke keranjang</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

/* ── 3. Why Extrait: the concentration story (figures as stated in our FAQ) ── */

const CONCENTRATION = [
  { label: 'Eau de Toilette (EDT)', min: 5, max: 15 },
  { label: 'Eau de Parfum (EDP)', min: 15, max: 20 },
  { label: 'Extrait De Parfum — CRUISER', min: 20, max: 40, ours: true },
]
const AXIS_MAX = 40

function WhyExtrait() {
  const perks = [
    { icon: Clock, title: 'Dirancang tahan 12–24 jam', text: 'Wangi tetap terasa dari pagi sampai malam, tanpa harus semprot ulang.' },
    { icon: SprayCan, title: 'Cukup 2–3 semprotan', text: 'Konsentrasi tinggi — sedikit saja sudah cukup, jadi lebih awet dan hemat.' },
    { icon: Droplets, title: '50 ml untuk 3–6 bulan', text: 'Satu botol menemani harimu berbulan-bulan, tergantung pemakaian.' },
  ]

  return (
    <section className="py-20 md:py-28 bg-obsidian-2/60">
      <div className="container max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          <div>
            <SectionHeader
              eyebrow="Kenapa Extrait De Parfum?"
              title={
                <>
                  Lebih pekat, <span className="text-gold">lebih tahan lama.</span>
                </>
              }
              subtitle="Kebanyakan parfum di pasaran adalah EDT atau EDP. CRUISER memakai konsentrasi tertinggi — Extrait De Parfum — supaya wanginya benar-benar terasa dan bertahan."
            />
            <div className="space-y-5">
              {perks.map(({ icon: Icon, title, text }, i) => (
                <motion.div
                  key={title}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: i * 0.1 }}
                  className="flex gap-4"
                >
                  <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-gold/10 text-gold">
                    <Icon size={20} />
                  </span>
                  <div>
                    <p className="font-sans text-sm font-semibold text-cream">{title}</p>
                    <p className="font-sans text-sm text-cream/60 mt-0.5">{text}</p>
                  </div>
                </motion.div>
              ))}
            </div>
            <Link href="/shop" className="btn-luxury mt-9">
              Coba Sekarang <ArrowRight size={15} />
            </Link>
          </div>

          {/* Concentration comparison: one measure, ranges on a shared 0–40% axis */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.8, ease: EASE }}
            className="card p-6 md:p-8"
          >
            <p className="font-sans text-sm font-semibold text-cream">Konsentrasi minyak wangi</p>
            <p className="font-sans text-xs text-cream/55 mt-0.5 mb-7">Semakin tinggi, semakin pekat & awet wanginya</p>
            <div className="space-y-6">
              {CONCENTRATION.map((row, i) => (
                <div key={row.label}>
                  <div className="mb-2 flex items-baseline justify-between gap-3 font-sans">
                    <span className={`text-sm ${row.ours ? 'font-semibold text-cream' : 'text-cream/70'}`}>{row.label}</span>
                    <span className={`text-sm tabular-nums ${row.ours ? 'font-semibold text-gold' : 'text-cream/60'}`}>
                      {row.min}–{row.max}%
                    </span>
                  </div>
                  <div className="relative h-3 rounded-full bg-obsidian-4/60">
                    <motion.div
                      initial={{ scaleX: 0 }}
                      whileInView={{ scaleX: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.9, delay: 0.2 + i * 0.15, ease: EASE }}
                      className={`absolute inset-y-0 origin-left rounded-full ${row.ours ? 'bg-gold' : 'bg-cream/35'}`}
                      style={{
                        left: `${(row.min / AXIS_MAX) * 100}%`,
                        width: `${((row.max - row.min) / AXIS_MAX) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-3 flex justify-between font-sans text-[11px] text-cream/45 tabular-nums">
              {[0, 10, 20, 30, 40].map((t) => (
                <span key={t}>{t}%</span>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

/* ── 4. Bundle banner: driven by the bundle product itself ─────────────── */

function BundleBanner({ product, scents }: { product: Product; scents: Product[] }) {
  const addToCart = useAddToCart()
  const saving = product.comparePrice && product.comparePrice > product.price ? product.comparePrice - product.price : 0
  const off = discountPct(product)
  const soldOut = product.stock <= 0
  const image = product.images?.[0]?.url ?? '/images/hero-triptych.png'
  const headline = product.tagline?.replace(/\.$/, '') || product.name

  return (
    <section className="pb-20 md:pb-28">
      <div className="container max-w-7xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.9, ease: EASE }}
          className="dark-section relative overflow-hidden rounded-3xl bg-obsidian group"
        >
          <div className="relative md:min-h-[480px] md:flex md:items-center">
            <div className="relative aspect-[16/10] md:aspect-auto md:absolute md:inset-y-0 md:right-0 md:w-[60%] overflow-hidden">
              <Image
                src={image}
                alt={product.name}
                fill
                className="object-cover object-center transition-transform duration-[1500ms] ease-out group-hover:scale-[1.04]"
                sizes="(max-width: 768px) 100vw, 60vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/10 to-transparent md:bg-gradient-to-r md:from-obsidian md:via-obsidian/30 md:to-transparent" />
            </div>

            <div className="relative z-10 px-7 pb-9 -mt-6 md:mt-0 md:p-14 max-w-xl">
              <span className="inline-flex items-center gap-2 font-sans text-xs font-semibold bg-gold-light text-ink px-3 py-1.5 rounded-full mb-5">
                Paling hemat{off > 0 ? ` · ${off}% lebih murah` : ''}
              </span>
              <h2 className="font-display text-[clamp(2rem,4vw,3.25rem)] leading-tight text-cream mb-3">{headline}</h2>
              <p className="font-sans text-base text-cream/75 mb-5 leading-relaxed">
                Belum bisa pilih satu? Coba semuanya sekaligus — ganti wangi sesuai mood dan momen, dengan harga paling hemat.
              </p>

              {scents.length > 0 && (
                <ul className="mb-7 flex flex-wrap gap-2">
                  {scents.map((s) => (
                    <li key={s.id} className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 font-sans text-xs text-cream">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: s.colorAccent ?? '#C9A84C' }} />
                      {s.name}
                    </li>
                  ))}
                </ul>
              )}

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mb-8">
                <span className="font-display text-4xl text-cream">{formatPrice(product.price)}</span>
                {saving > 0 && (
                  <>
                    <span className="font-sans text-base text-cream/45 line-through">{formatPrice(product.comparePrice!)}</span>
                    <span className="font-sans text-xs font-bold bg-red-600 text-white px-3 py-1.5 rounded-full">
                      Hemat {formatPrice(saving)}
                    </span>
                  </>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => addToCart(product)}
                  disabled={soldOut}
                  className="btn-luxury disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ShoppingBag size={15} />
                  {soldOut ? 'Stok Habis' : 'Ambil Bundle'}
                </button>
                <Link href={`/products/${product.slug}`} className="btn-luxury-outline">
                  Lihat Detail <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

/** Scents included in a bundle: the ones its name/description mention by name. */
function bundleContents(bundle: Product, scents: Product[]) {
  const text = `${bundle.name} ${bundle.tagline ?? ''} ${bundle.description}`.toLowerCase()
  return scents.filter((s) => text.includes(s.name.toLowerCase()))
}

export function ProductsShowcase({ products: productList }: Props) {
  const bundle = productList.find(isBundle)
  const scents = productList.filter((p) => !isBundle(p))

  return (
    <>
      <ScentTiles scents={scents} />
      <ScentFinder scents={scents} />

      <section className="pb-20 md:pb-28" id="collection">
        <div className="container max-w-7xl mx-auto px-4 sm:px-6">
          <SectionHeader
            eyebrow="Belanja Sekarang"
            title="Koleksi CRUISER"
            subtitle="Harga spesial untuk semua aroma — tambahkan ke keranjang langsung dari sini."
            action={{ href: '/shop', label: 'Lihat semua' }}
          />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
            {productList.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        </div>
      </section>

      {bundle && <BundleBanner product={bundle} scents={bundleContents(bundle, scents)} />}
      <WhyExtrait />
    </>
  )
}
