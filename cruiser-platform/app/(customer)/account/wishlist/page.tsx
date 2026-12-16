'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Heart } from 'lucide-react'
import type { Product } from '@/types'
import { useWishlistStore } from '@/features/wishlist/wishlistStore'
import { ProductCard } from '@/components/shop/ProductCard'

export default function WishlistPage() {
  const { productIds } = useWishlistStore()
  const [catalog, setCatalog] = useState<Product[] | null>(null)

  useEffect(() => {
    fetch('/api/products')
      .then((r) => r.json() as Promise<{ products?: Product[] }>)
      .then((d) => setCatalog(d.products ?? []))
      .catch(() => setCatalog([]))
  }, [])

  // Live prices & stock from the catalogue; products that were removed simply drop out.
  const wished = (catalog ?? []).filter((p) => productIds.includes(p.id))

  return (
    <div className="min-h-screen pt-28 pb-20">
      <div className="container max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center gap-3 mb-8">
          <Link href="/account" className="font-sans text-xs text-cream/55 hover:text-cream transition-colors">
            ← Akun
          </Link>
          <span className="text-cream/20">/</span>
          <h1 className="font-display text-2xl text-cream">Wishlist</h1>
          {wished.length > 0 && (
            <span className="rounded-full bg-gold/10 px-2 py-0.5 font-sans text-xs font-medium text-gold">{wished.length}</span>
          )}
        </div>

        {catalog === null ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {Array.from({ length: Math.max(productIds.length, 2) }).map((_, i) => (
              <div key={i} className="card aspect-[4/6] animate-pulse" />
            ))}
          </div>
        ) : wished.length === 0 ? (
          <div className="card text-center py-20 px-6">
            <Heart size={40} className="text-cream/20 mx-auto mb-5" />
            <h2 className="font-display text-2xl text-cream mb-2">Wishlist kamu masih kosong</h2>
            <p className="font-sans text-sm text-cream/55 mb-8">Tekan ikon hati di produk untuk menyimpan wangi favoritmu.</p>
            <Link href="/shop" className="btn-luxury">
              Jelajahi Koleksi
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {wished.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
