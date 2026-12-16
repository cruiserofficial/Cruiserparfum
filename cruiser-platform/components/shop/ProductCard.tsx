'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { Heart, ShoppingBag, Star, Check } from 'lucide-react'
import { useCartStore } from '@/features/cart/cartStore'
import { useWishlistStore } from '@/features/wishlist/wishlistStore'
import { formatPrice, calculateDiscount, cn, formatSold } from '@/lib/utils'
import type { Product } from '@/types'
import toast from 'react-hot-toast'
import { dnaLabel, scentTags } from '@/lib/scent'

interface Props {
  product: Product
  variant?: 'default' | 'compact'
  index?: number
}

export function ProductCard({ product, variant = 'default', index = 0 }: Props) {
  const { addItem } = useCartStore()
  const { toggle, has } = useWishlistStore()
  const [added, setAdded] = useState(false)
  const isWished = has(product.id)
  const images = product.images ?? []
  const primaryImage = images[0]?.url ?? `/images/${product.slug}-splash.png`
  const hoverImage = images[1]?.url
  const discount = product.comparePrice ? calculateDiscount(product.price, product.comparePrice) : 0
  const soldOut = product.stock <= 0
  const hasRating = (product.reviewCount ?? 0) > 0 && product.avgRating != null
  const sold = product.soldCount ?? 0
  const lowStock = !soldOut && product.stock <= 5

  function handleAddToCart(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    if (soldOut) return
    addItem({
      id: product.id,
      productId: product.id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      imageUrl: primaryImage,
      stock: product.stock,
    })
    toast.success(`${product.name} masuk keranjang`)
    setAdded(true)
    setTimeout(() => setAdded(false), 1600)
  }

  function handleWishlist(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    toggle(product.id)
    toast.success(isWished ? 'Dihapus dari wishlist' : 'Disimpan ke wishlist')
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.6, delay: (index % 4) * 0.08, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="group relative h-full"
    >
      <Link
        href={`/products/${product.slug}`}
        className="flex h-full flex-col card overflow-hidden transition-all duration-500 hover:-translate-y-1 hover:shadow-card-hover"
      >
        {/* Image */}
        <div
          className={cn(
            'relative overflow-hidden bg-obsidian-4',
            variant === 'compact' ? 'aspect-square' : 'aspect-[4/5]',
          )}
        >
          <Image
            src={primaryImage}
            alt={`${product.name} by CRUISER`}
            fill
            className={cn(
              'object-cover transition-all duration-700 ease-out group-hover:scale-[1.05]',
              hoverImage && 'group-hover:opacity-0',
            )}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
          {hoverImage && (
            <Image
              src={hoverImage}
              alt=""
              aria-hidden
              fill
              className="object-cover opacity-0 scale-[1.05] transition-all duration-700 ease-out group-hover:opacity-100 group-hover:scale-100"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            />
          )}

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col items-start gap-1.5 z-10">
            {discount > 0 && (
              <span className="font-sans text-[10px] font-bold tracking-wide bg-red-600 text-white px-2 py-1 rounded-full">
                -{discount}%
              </span>
            )}
            {product.isBestseller && (
              <span className="font-sans text-[9px] font-semibold tracking-[0.15em] uppercase bg-gold-light text-ink px-2 py-1 rounded-full">
                Terlaris
              </span>
            )}
            {product.isNew && (
              <span className="font-sans text-[9px] font-semibold tracking-[0.15em] uppercase bg-ink text-ivory px-2 py-1 rounded-full">
                Baru
              </span>
            )}
          </div>

          {/* Wishlist */}
          <button
            onClick={handleWishlist}
            className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-ivory/90 backdrop-blur flex items-center justify-center shadow-sm transition-all duration-300 hover:scale-110 sm:opacity-0 sm:group-hover:opacity-100"
            aria-label={isWished ? 'Hapus dari wishlist' : 'Simpan ke wishlist'}
          >
            <Heart size={15} className={cn('transition-colors', isWished ? 'text-red-600 fill-red-600' : 'text-ink/70')} />
          </button>

          {soldOut && (
            <div className="absolute inset-0 bg-ivory/60 backdrop-blur-[2px] flex items-center justify-center z-10">
              <span className="font-sans text-[11px] font-semibold tracking-[0.12em] uppercase bg-ink text-ivory px-4 py-2 rounded-full">
                Stok Habis
              </span>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex flex-1 flex-col p-4 sm:p-5">
          {scentTags(product).length > 0 && (
            <p className="font-sans text-[9px] sm:text-[10px] tracking-[0.12em] uppercase text-gold mb-1.5 truncate">
              {scentTags(product).map(dnaLabel).join(' · ')}
            </p>
          )}
          <h3 className="font-display text-lg sm:text-xl text-cream leading-tight mb-1 group-hover:text-gold transition-colors">
            {product.name}
          </h3>
          {variant === 'default' && product.tagline && (
            <p className="hidden sm:block font-serif text-sm text-cream/55 mb-2 truncate">{product.tagline}</p>
          )}

          {(hasRating || sold > 0) && (
            <div className="flex items-center gap-1.5 mb-2 font-sans text-xs text-cream/70">
              {hasRating && (
                <>
                  <Star size={12} className="text-gold fill-gold" />
                  <span>
                    {product.avgRating!.toFixed(1)} <span className="text-cream/45">({product.reviewCount})</span>
                  </span>
                </>
              )}
              {hasRating && sold > 0 && <span className="text-cream/30">·</span>}
              {sold > 0 && <span className="text-cream/55">{formatSold(sold)} terjual</span>}
            </div>
          )}

          <div className="mt-auto pt-2 flex flex-wrap items-baseline gap-x-2">
            <span className="font-sans text-base sm:text-lg font-semibold text-cream">{formatPrice(product.price)}</span>
            {product.comparePrice && product.comparePrice > product.price && (
              <span className="font-sans text-xs sm:text-sm text-cream/45 line-through">
                {formatPrice(product.comparePrice)}
              </span>
            )}
          </div>
          {lowStock && (
            <p className="font-sans text-[11px] text-amber-700 mt-1">Sisa {product.stock} lagi</p>
          )}

          <button
            onClick={handleAddToCart}
            disabled={soldOut}
            className="btn-ink mt-4 w-full px-3 py-3 text-[10px] sm:text-[11px] tracking-[0.15em]"
          >
            <AnimatePresence mode="wait" initial={false}>
              {added ? (
                <motion.span
                  key="added"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="flex items-center gap-2"
                >
                  <Check size={14} /> Ditambahkan
                </motion.span>
              ) : (
                <motion.span
                  key="add"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="flex items-center gap-2"
                >
                  <ShoppingBag size={14} /> {soldOut ? 'Stok Habis' : '+ Keranjang'}
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </Link>
    </motion.article>
  )
}
