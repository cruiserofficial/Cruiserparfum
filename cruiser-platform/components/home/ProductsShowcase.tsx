'use client'

import Image from 'next/image'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowRight, ArrowUpRight, ShoppingBag } from 'lucide-react'
import type { Product } from '@/types'
import { formatPrice } from '@/lib/utils'
import { useCartStore } from '@/features/cart/cartStore'
import { ProductCard } from '@/components/shop/ProductCard'
import toast from 'react-hot-toast'

interface Props {
  products: Product[]
}

const EASE = [0.25, 0.46, 0.45, 0.94] as const

// Mood shots per scent, used by the "Pilih Aromamu" tiles.
const SCENT_ART: Record<string, { image: string; accent: string; mood: string }> = {
  eternity: { image: '/images/eternity-packaging.png', accent: '#8B9E6A', mood: 'Segar · Manis · Bikin nagih' },
  noctis: { image: '/images/noctis-packaging.png', accent: '#7A1A45', mood: 'Hangat · Sensual · Dalam' },
  liberea: { image: '/images/liberea-packaging.png', accent: '#1A5F8A', mood: 'Lembut · Segar · Menenangkan' },
}

function isBundle(p: Product) {
  return p.slug.includes('bundle') || p.name.toLowerCase().includes('bundle')
}

export function SectionHeader({
  eyebrow,
  title,
  action,
  center,
}: {
  eyebrow: string
  title: React.ReactNode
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
      <div>
        <p className={center ? 'eyebrow mb-3 justify-center' : 'eyebrow mb-3'}>{eyebrow}</p>
        <h2 className="font-display text-[clamp(1.9rem,4vw,3rem)] leading-[1.1] text-cream">{title}</h2>
      </div>
      {action && (
        <Link
          href={action.href}
          className="group inline-flex items-center gap-2 font-sans text-xs font-semibold tracking-[0.2em] uppercase text-cream/70 hover:text-gold transition-colors"
        >
          {action.label}
          <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
        </Link>
      )}
    </motion.div>
  )
}

function ScentSelector({ products }: { products: Product[] }) {
  const scents = products.filter((p) => SCENT_ART[p.slug])
  if (scents.length === 0) return null

  return (
    <section className="py-20 md:py-28" id="scents">
      <div className="container max-w-7xl mx-auto px-4 sm:px-6">
        <SectionHeader
          eyebrow="Pilih Aromamu"
          title={
            <>
              Satu Brand, <span className="text-gold">Tiga Karakter</span>
            </>
          }
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
          {scents.map((p, i) => {
            const art = SCENT_ART[p.slug]
            return (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.8, delay: i * 0.12, ease: EASE }}
              >
                <Link
                  href={`/products/${p.slug}`}
                  className="dark-section group relative block aspect-[5/4] md:aspect-[3/4] overflow-hidden rounded-2xl"
                >
                  <Image
                    src={art.image}
                    alt={`${p.name} — kemasan dan botol`}
                    fill
                    className="object-cover object-right md:object-center transition-transform duration-[1400ms] ease-out group-hover:scale-110"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                  <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 via-45% to-transparent md:hidden" />
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 mix-blend-soft-light"
                    style={{ backgroundColor: art.accent }}
                  />

                  <div className="absolute inset-x-0 bottom-0 p-6 md:p-7">
                    <span
                      className="block h-0.5 w-10 mb-4 transition-all duration-500 group-hover:w-20"
                      style={{ backgroundColor: art.accent }}
                    />
                    <h3 className="font-display text-3xl md:text-4xl text-cream tracking-wide">{p.name}</h3>
                    <p className="font-serif italic text-lg text-cream/80 mt-1">{p.tagline}</p>
                    <div className="flex items-center justify-between mt-4">
                      <p className="font-sans text-[10px] tracking-[0.25em] uppercase text-cream/70">{art.mood}</p>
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

function BundleBanner({ product }: { product: Product }) {
  const { addItem, openCart } = useCartStore()
  const saving =
    product.comparePrice && product.comparePrice > product.price ? product.comparePrice - product.price : 0
  const soldOut = product.stock <= 0

  function addToCart() {
    if (soldOut) return
    addItem({
      id: product.id,
      productId: product.id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      imageUrl: product.images?.[0]?.url ?? '/images/all-bundle.png',
      stock: product.stock,
    })
    toast.success(`${product.name} masuk keranjang`)
    openCart()
  }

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
          <div className="relative md:min-h-[460px] md:flex md:items-center">
            <div className="relative aspect-[16/10] md:aspect-auto md:absolute md:inset-0 overflow-hidden">
              <Image
                src="/images/hero-triptych.png"
                alt="Eternity, Noctis, dan Liberea dalam satu set"
                fill
                className="object-cover object-center md:object-right transition-transform duration-[1500ms] ease-out group-hover:scale-[1.03]"
                sizes="100vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/10 to-transparent md:bg-gradient-to-r md:from-obsidian md:from-30% md:via-obsidian/85 md:via-50% md:to-transparent" />
            </div>

            <div className="relative z-10 px-7 pb-9 -mt-6 md:mt-0 md:p-14 max-w-xl">
              <span className="inline-flex items-center gap-2 font-sans text-[10px] font-semibold tracking-[0.25em] uppercase bg-gold-light text-ink px-3 py-1.5 rounded-full mb-6">
                Paling Hemat
              </span>
              <h2 className="font-display text-[clamp(2rem,4vw,3.25rem)] leading-tight text-cream mb-3">
                Satu Set, <span className="text-gold-gradient">Tiga Karakter.</span>
              </h2>
              <p className="font-serif text-lg text-cream/75 mb-7 leading-relaxed">
                Eternity, Noctis, dan Liberea dalam satu paket. Ganti wangi sesuai mood, dari pagi sampai malam.
              </p>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mb-8">
                <span className="font-display text-4xl text-cream">{formatPrice(product.price)}</span>
                {saving > 0 && (
                  <>
                    <span className="font-sans text-base text-cream/45 line-through">
                      {formatPrice(product.comparePrice!)}
                    </span>
                    <span className="font-sans text-xs font-bold bg-red-600 text-white px-3 py-1.5 rounded-full">
                      Hemat {formatPrice(saving)}
                    </span>
                  </>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={addToCart}
                  disabled={soldOut}
                  className="btn-luxury disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ShoppingBag size={14} />
                  {soldOut ? 'Stok Habis' : 'Ambil Bundle'}
                </button>
                <Link href={`/products/${product.slug}`} className="btn-luxury-outline">
                  Lihat Detail <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

export function ProductsShowcase({ products: productList }: Props) {
  const bundle = productList.find(isBundle)

  return (
    <>
      <ScentSelector products={productList} />

      <section className="pb-20 md:pb-28" id="collection">
        <div className="container max-w-7xl mx-auto px-4 sm:px-6">
          <SectionHeader eyebrow="Belanja Sekarang" title="Koleksi CRUISER" action={{ href: '/shop', label: 'Lihat semua' }} />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
            {productList.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        </div>
      </section>

      {bundle && <BundleBanner product={bundle} />}
    </>
  )
}
