'use client'

import Image from 'next/image'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowRight, ShoppingBag } from 'lucide-react'
import type { Product } from '@/types'
import { formatPrice, calculateDiscount } from '@/lib/utils'
import { useCartStore } from '@/features/cart/cartStore'
import toast from 'react-hot-toast'

interface Props {
  products: Product[]
}

const ACCENT_COLORS: Record<string, string> = {
  eternity: '#8B9E6A',
  noctis: '#7A1A45',
  liberea: '#1A5F8A',
}

const EASE = [0.25, 0.46, 0.45, 0.94] as const

function isBundle(p: Product) {
  return p.slug.includes('bundle') || p.name.toLowerCase().includes('bundle')
}

function imageOf(p: Product) {
  return p.images?.[0]?.url ?? `/images/${p.slug}-splash.png`
}

function useAddToCart(product: Product) {
  const { addItem, openCart } = useCartStore()
  return (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (product.stock <= 0) return
    addItem({
      id: product.id,
      productId: product.id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      imageUrl: imageOf(product),
      stock: product.stock,
    })
    toast.success(`${product.name} masuk keranjang`)
    openCart()
  }
}

function ScentCard({ product, index }: { product: Product; index: number }) {
  const accent = product.colorAccent ?? ACCENT_COLORS[product.slug] ?? '#C9A84C'
  const discount = product.comparePrice ? calculateDiscount(product.price, product.comparePrice) : 0
  const addToCart = useAddToCart(product)
  const soldOut = product.stock <= 0

  return (
    <motion.article
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.8, delay: index * 0.12, ease: EASE }}
      className="group relative"
    >
      <Link href={`/products/${product.slug}`} className="block">
        <div className="relative overflow-hidden bg-obsidian-3 aspect-[3/4] mb-6 ring-1 ring-white/[0.06]">
          <Image
            src={imageOf(product)}
            alt={`${product.name} by CRUISER`}
            fill
            className="object-cover object-center transition-transform duration-[1200ms] ease-out group-hover:scale-[1.06]"
            sizes="(max-width: 768px) 100vw, 33vw"
          />

          {/* Accent glow + bottom fade */}
          <div
            className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700"
            style={{ background: `radial-gradient(circle at 50% 60%, ${accent}33 0%, transparent 70%)` }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian/80 via-transparent to-transparent" />
          <div className="absolute inset-x-0 top-0 h-1" style={{ backgroundColor: accent }} />

          {/* Badges */}
          <div className="absolute top-4 left-4 flex flex-col gap-2">
            {product.isBestseller && (
              <span className="font-sans text-[10px] tracking-[0.2em] uppercase bg-gold text-obsidian px-3 py-1.5 font-semibold">
                Bestseller
              </span>
            )}
            {product.isNew && (
              <span className="font-sans text-[10px] tracking-[0.2em] uppercase bg-cream/10 backdrop-blur-sm text-cream border border-white/20 px-3 py-1.5">
                New
              </span>
            )}
          </div>
          {discount > 0 && (
            <span className="absolute top-4 right-4 font-sans text-[10px] font-semibold tracking-[0.1em] bg-obsidian/70 backdrop-blur-sm text-gold border border-gold/30 px-2.5 py-1.5">
              -{discount}%
            </span>
          )}

          {/* Scent profile sits on the image */}
          <p className="absolute bottom-5 inset-x-0 text-center font-sans text-[10px] tracking-[0.35em] uppercase text-cream/80 transition-opacity duration-500 md:group-hover:opacity-0">
            {product.dna?.join(' · ')}
          </p>

          {/* Quick add (desktop hover) */}
          <div className="absolute inset-x-0 bottom-0 p-4 translate-y-full md:group-hover:translate-y-0 transition-transform duration-500 hidden md:block">
            <button
              onClick={addToCart}
              disabled={soldOut}
              className="btn-luxury w-full text-[11px] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ShoppingBag size={14} />
              {soldOut ? 'Stok Habis' : 'Tambah ke Keranjang'}
            </button>
          </div>
        </div>

        <div className="text-center">
          <h3 className="font-display text-2xl tracking-wide text-cream group-hover:text-gold transition-colors duration-300 mb-1">
            {product.name.toUpperCase()}
          </h3>
          {product.tagline && (
            <p className="font-serif italic text-base text-cream/55 mb-3">&ldquo;{product.tagline}&rdquo;</p>
          )}
          <div className="flex items-center justify-center gap-3">
            <span className="font-sans text-lg text-cream">{formatPrice(product.price)}</span>
            {product.comparePrice && product.comparePrice > product.price && (
              <span className="font-sans text-sm text-cream/35 line-through">
                {formatPrice(product.comparePrice)}
              </span>
            )}
          </div>
        </div>
      </Link>

      {/* Quick add (mobile: always visible, outside the link) */}
      <button
        onClick={addToCart}
        disabled={soldOut}
        className="md:hidden mt-4 w-full btn-luxury-outline py-3 text-[11px] disabled:opacity-50"
      >
        <ShoppingBag size={14} />
        {soldOut ? 'Stok Habis' : 'Tambah ke Keranjang'}
      </button>
    </motion.article>
  )
}

function BundleBanner({ product }: { product: Product }) {
  const addToCart = useAddToCart(product)
  const saving = product.comparePrice && product.comparePrice > product.price ? product.comparePrice - product.price : 0
  const soldOut = product.stock <= 0

  return (
    <motion.article
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.9, ease: EASE }}
      className="relative mt-20 md:mt-24 overflow-hidden ring-1 ring-gold/20 group"
    >
      <Link href={`/products/${product.slug}`} className="absolute inset-0 z-10" aria-label={`Lihat ${product.name}`} />

      <div className="relative md:min-h-[440px] md:flex md:items-center bg-obsidian">
        {/* Phones: picture on top. Desktop: picture fills the banner behind the text. */}
        <div className="relative aspect-[16/10] md:aspect-auto md:absolute md:inset-0 overflow-hidden">
          <Image
            src="/images/hero-triptych.png"
            alt="Eternity, Noctis, dan Liberea dalam satu set"
            fill
            className="object-cover object-center md:object-right transition-transform duration-[1500ms] ease-out group-hover:scale-[1.03]"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/10 to-transparent md:bg-gradient-to-r md:from-obsidian md:from-30% md:via-obsidian/85 md:via-50% md:to-obsidian/0" />
        </div>

        <div className="relative z-20 px-7 pb-9 -mt-6 md:mt-0 md:p-14 max-w-xl pointer-events-none">
          <p className="label-gold w-fit mb-6">Best Value</p>
          <h3 className="font-display text-[clamp(2rem,4vw,3rem)] leading-tight text-cream mb-3">
            Satu Set, <span className="text-gold-gradient">Tiga Karakter.</span>
          </h3>
          <p className="font-serif text-lg text-cream/70 mb-6 leading-relaxed">
            Eternity, Noctis, dan Liberea dalam satu paket. Ganti wangi sesuai mood, dari pagi sampai malam.
          </p>

          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2 mb-8">
            <span className="font-display text-4xl text-cream">{formatPrice(product.price)}</span>
            {saving > 0 && (
              <>
                <span className="font-sans text-base text-cream/40 line-through">
                  {formatPrice(product.comparePrice!)}
                </span>
                <span className="font-sans text-xs font-semibold tracking-[0.15em] uppercase bg-gold/15 text-gold border border-gold/30 px-3 py-1.5">
                  Hemat {formatPrice(saving)}
                </span>
              </>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pointer-events-auto">
            <button
              onClick={addToCart}
              disabled={soldOut}
              className="btn-luxury relative z-20 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ShoppingBag size={14} />
              {soldOut ? 'Stok Habis' : 'Ambil Bundle'}
            </button>
            <Link href={`/products/${product.slug}`} className="btn-luxury-outline relative z-20 bg-obsidian/40 backdrop-blur-sm">
              Lihat Detail <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </div>
    </motion.article>
  )
}

export function ProductsShowcase({ products: productList }: Props) {
  const singles = productList.filter((p) => !isBundle(p))
  const bundle = productList.find(isBundle)

  return (
    <section className="py-24 md:py-32" id="collection">
      <div className="container max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.8, ease: EASE }}
          className="text-center mb-16"
        >
          <p className="label-gold mx-auto w-fit mb-6">Our Collection</p>
          <h2 className="font-display text-[clamp(2rem,5vw,3.5rem)] text-cream mb-4">
            Three Signatures. One Identity.
          </h2>
          <p className="font-serif text-cream/55 text-lg max-w-xl mx-auto">
            Setiap aroma punya ceritanya sendiri. Temukan yang paling &ldquo;kamu&rdquo;.
          </p>
          <div className="ornament mt-8">
            <span className="text-gold text-xs">◆</span>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-12 sm:gap-6 lg:gap-12">
          {singles.map((product, i) => (
            <ScentCard key={product.id} product={product} index={i} />
          ))}
        </div>

        {bundle && <BundleBanner product={bundle} />}

        <div className="text-center mt-16">
          <Link href="/shop" className="btn-luxury-outline inline-flex">
            Lihat Semua Produk <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </section>
  )
}
