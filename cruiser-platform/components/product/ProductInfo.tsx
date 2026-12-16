'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { ShoppingBag, Heart, Share2, Star, Minus, Plus, Zap, ShieldCheck, Gift, Truck, ArrowRight } from 'lucide-react'
import { dnaLabel, scentTags } from '@/lib/scent'
import { useCartStore } from '@/features/cart/cartStore'
import { useWishlistStore } from '@/features/wishlist/wishlistStore'
import { formatPrice, calculateDiscount, formatSold } from '@/lib/utils'
import type { Product } from '@/types'
import toast from 'react-hot-toast'

interface Props {
  product: Product
  bundle?: Product | null
}

export function ProductInfo({ product, bundle }: Props) {
  const [qty, setQty] = useState(1)
  const ctaRef = useRef<HTMLDivElement>(null)
  const [showStickyBar, setShowStickyBar] = useState(false)

  // On phones, keep a buy bar on screen once the main buttons scroll away.
  useEffect(() => {
    const el = ctaRef.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => setShowStickyBar(!entry.isIntersecting && entry.boundingClientRect.top < 0),
      { threshold: 0 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Lift the live-chat bubble so it doesn't cover the buy bar.
  useEffect(() => {
    if (showStickyBar) document.body.dataset.stickyBuy = 'on'
    else delete document.body.dataset.stickyBuy
    return () => {
      delete document.body.dataset.stickyBuy
    }
  }, [showStickyBar])
  const { addItem } = useCartStore()
  const { toggle, has } = useWishlistStore()
  const isWished = has(product.id)
  const hasRating = (product.reviewCount ?? 0) > 0 && product.avgRating != null
  const sold = product.soldCount ?? 0
  const isExtrait = /extrait/i.test(product.concentration)
  const discount = product.comparePrice
    ? calculateDiscount(product.price, product.comparePrice)
    : 0
  const primaryImage = product.images?.[0]?.url ?? `/images/${product.slug}-splash.png`

  function handleAddToCart() {
    addItem({
      id: product.id,
      productId: product.id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      imageUrl: primaryImage,
      stock: product.stock,
      quantity: qty,
    })
    toast.success(`${product.name} ×${qty} masuk keranjang`)
  }

  async function handleShare() {
    try {
      await navigator.share({
        title: `CRUISER ${product.name.toUpperCase()}`,
        text: `${product.tagline} — ${formatPrice(product.price)}`,
        url: window.location.href,
      })
    } catch {
      await navigator.clipboard.writeText(window.location.href)
      toast.success('Link disalin!')
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Brand & badges */}
      <div className="flex items-center gap-3">
        <p className="font-sans text-xs font-semibold tracking-[0.12em] uppercase text-gold">CRUISER</p>
        {product.isBestseller && (
          <span className="font-sans text-[11px] font-semibold rounded-full bg-gold text-ink px-2.5 py-0.5">Terlaris</span>
        )}
        {product.isNew && (
          <span className="font-sans text-[11px] font-semibold rounded-full bg-ink text-ivory px-2.5 py-0.5">Baru</span>
        )}
      </div>

      {/* Name */}
      <div>
        <h1 className="font-display text-[clamp(2.5rem,6vw,4rem)] leading-none text-cream mb-2">
          {product.name}
        </h1>
        {product.tagline && <p className="font-sans text-lg text-cream/60">{product.tagline}</p>}
      </div>

      {/* DNA */}
      {scentTags(product).length > 0 && (
        <div>
          <p className="font-sans text-xs text-cream/55 mb-2">Cocok buat kamu yang suka wangi:</p>
          <div className="flex gap-2 flex-wrap">
            {scentTags(product).map((d) => (
              <span key={d} className="font-sans text-xs rounded-full bg-obsidian-3 border border-cream/15 text-cream/80 px-3 py-1.5">
                {dnaLabel(d)}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Rating & sold — real numbers only */}
      {(hasRating || sold > 0) && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {hasRating && (
            <a href="#ulasan" className="flex items-center gap-2 group">
              <div className="flex gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={14}
                    className={i < Math.round(product.avgRating!) ? 'text-gold fill-gold' : 'text-gold/20'}
                  />
                ))}
              </div>
              <span className="font-sans text-sm text-cream/70 group-hover:text-cream">
                {product.avgRating!.toFixed(1)} <span className="text-cream/50">({product.reviewCount} ulasan)</span>
              </span>
            </a>
          )}
          {hasRating && sold > 0 && <span className="h-4 w-px bg-cream/15" />}
          {sold > 0 && <span className="font-sans text-sm text-cream/60">{formatSold(sold)} terjual</span>}
        </div>
      )}

      {/* Divider */}
      <div className="h-px bg-cream/[0.06]" />

      {/* Price */}
      <div>
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
          <span className="font-display text-4xl text-cream">{formatPrice(product.price)}</span>
          {product.comparePrice && product.comparePrice > product.price && (
            <>
              <span className="font-sans text-lg text-cream/45 line-through">{formatPrice(product.comparePrice)}</span>
              <span className="font-sans text-xs font-bold rounded-full bg-red-600 text-white px-2.5 py-1">Hemat {discount}%</span>
            </>
          )}
        </div>
        {product.comparePrice && product.comparePrice > product.price && (
          <p className="font-sans text-sm text-emerald-700 mt-2">
            Kamu hemat {formatPrice(product.comparePrice - product.price)} dari harga normal
          </p>
        )}
      </div>

      {/* Specs */}
      <div className={`glass p-4 grid gap-4 ${isExtrait ? 'grid-cols-3' : 'grid-cols-2'}`}>
        <div>
          <p className="font-sans text-[11px] text-cream/50 mb-1">Jenis</p>
          <p className="font-sans text-sm font-medium text-cream">{product.concentration}</p>
        </div>
        <div>
          <p className="font-sans text-[11px] text-cream/50 mb-1">Ukuran</p>
          <p className="font-sans text-sm font-medium text-cream">{product.volumeMl} ml</p>
        </div>
        {isExtrait && (
          <div>
            <p className="font-sans text-[11px] text-cream/50 mb-1">Ketahanan</p>
            <p className="font-sans text-sm font-medium text-cream">12–24 jam*</p>
          </div>
        )}
        {isExtrait && (
          <p className="col-span-3 -mt-1 font-sans text-[11px] text-cream/45">*Bisa berbeda tergantung jenis kulit & cara pakai.</p>
        )}
      </div>

      {/* Description */}
      <p className="font-sans text-cream/70 text-[15px] leading-relaxed">{product.description}</p>

      {/* Stock */}
      <div className="flex items-center gap-2">
        <span
          className={`w-2 h-2 rounded-full ${product.stock > 10 ? 'bg-emerald-400' : product.stock > 0 ? 'bg-amber-400' : 'bg-red-400'}`}
        />
        <span className="font-sans text-xs text-cream/50">
          {product.stock > 10
            ? 'Stok tersedia · siap dikirim'
            : product.stock > 0
            ? `Sisa ${product.stock} lagi — amankan sekarang`
            : 'Stok habis'}
        </span>
      </div>

      {/* Quantity */}
      <div className="flex items-center gap-4">
        <p className="font-sans text-sm text-cream/60">Jumlah</p>
        <div className="flex items-center rounded-full border border-cream/15 bg-obsidian-3">
          <button
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            className="w-10 h-10 flex items-center justify-center text-cream/50 hover:text-cream transition-colors"
          >
            <Minus size={14} />
          </button>
          <span className="w-10 h-10 flex items-center justify-center font-sans text-sm text-cream">
            {qty}
          </span>
          <button
            onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
            className="w-10 h-10 flex items-center justify-center text-cream/50 hover:text-cream transition-colors"
          >
            <Plus size={14} />
          </button>
        </div>
      </div>

      {/* CTAs */}
      <div ref={ctaRef} className="flex flex-col gap-3">
        <button
          onClick={handleAddToCart}
          disabled={product.stock === 0}
          className="btn-luxury w-full flex items-center justify-center gap-3 py-4 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ShoppingBag size={16} />
          {product.stock === 0 ? 'Stok Habis' : 'Tambah ke Keranjang'}
        </button>
        <Link
          href="/checkout"
          onClick={() => {
            if (product.stock > 0) handleAddToCart()
          }}
          className="btn-luxury-outline w-full flex items-center justify-center gap-3 py-4"
        >
          <Zap size={16} />
          Beli Sekarang
        </Link>
      </div>

      {/* Bundle upsell */}
      {bundle && bundle.id !== product.id && (
        <Link
          href={`/products/${bundle.slug}`}
          className="group flex items-center gap-4 rounded-xl border border-gold/30 bg-gold/[0.06] p-4 hover:border-gold/60 transition-colors"
        >
          <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-obsidian-2">
            <Image src={bundle.images?.[0]?.url ?? '/images/all-bundle.png'} alt={bundle.name} fill className="object-cover" sizes="64px" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-sans text-sm font-semibold text-cream">Mau coba semua aromanya?</p>
            <p className="font-sans text-xs text-cream/60 mt-0.5">
              Ambil {bundle.name} cuma {formatPrice(bundle.price)}
              {bundle.comparePrice && bundle.comparePrice > bundle.price
                ? ` — hemat ${formatPrice(bundle.comparePrice - bundle.price)}`
                : ''}
            </p>
          </div>
          <ArrowRight size={16} className="text-gold transition-transform group-hover:translate-x-1" />
        </Link>
      )}

      {/* Secondary actions */}
      <div className="flex gap-4">
        <button
          onClick={() => { toggle(product.id); toast.success(isWished ? 'Dihapus dari wishlist' : 'Disimpan ke wishlist') }}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-full border border-cream/15 text-cream/65 hover:text-cream hover:border-cream/30 transition-all font-sans text-sm"
        >
          <Heart size={14} className={isWished ? 'text-red-600 fill-red-400' : ''} />
          {isWished ? 'Tersimpan' : 'Simpan'}
        </button>
        <button
          onClick={handleShare}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-full border border-cream/15 text-cream/65 hover:text-cream hover:border-cream/30 transition-all font-sans text-sm"
        >
          <Share2 size={14} />
          Bagikan
        </button>
      </div>

      {/* Trust signals */}
      <div className="grid grid-cols-3 gap-4 pt-2">
        {[
          { icon: ShieldCheck, label: '100% Original' },
          { icon: Gift, label: 'Kemasan premium' },
          { icon: Truck, label: 'Kirim ke seluruh Indonesia' },
        ].map(({ icon: Icon, label }) => (
          <div key={label} className="flex flex-col items-center text-center gap-2 py-3 px-2 rounded-xl border border-cream/[0.08] bg-obsidian-3">
            <Icon size={18} className="text-gold" strokeWidth={1.5} />
            <p className="font-sans text-[11px] text-cream/65">{label}</p>
          </div>
        ))}
      </div>

      {/* Sticky buy bar (mobile) */}
      <div
        className={`lg:hidden fixed inset-x-0 bottom-0 z-40 border-t border-gold/20 bg-obsidian/95 backdrop-blur-md px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-transform duration-300 ${
          showStickyBar ? 'translate-y-0' : 'translate-y-full'
        }`}
        aria-hidden={!showStickyBar}
      >
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="font-display text-base text-cream truncate">{product.name}</p>
            <p className="font-sans text-sm text-gold">{formatPrice(product.price)}</p>
          </div>
          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            tabIndex={showStickyBar ? 0 : -1}
            className="btn-luxury px-5 py-3 text-[10px] disabled:opacity-50"
          >
            <ShoppingBag size={14} />
            {product.stock === 0 ? 'Habis' : '+ Keranjang'}
          </button>
        </div>
      </div>
    </div>
  )
}
