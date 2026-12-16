import type { Metadata } from 'next'
import { Suspense } from 'react'
import { ShopClient } from './ShopClient'
import { SITE } from '@/lib/constants'
import { getActiveProducts } from '@/lib/products'

export const revalidate = 30

export const metadata: Metadata = {
  title: 'Shop — All Fragrances',
  description: `Explore the complete CRUISER fragrance collection. ${SITE.description}`,
  alternates: { canonical: `${SITE.url}/shop` },
}

export default async function ShopPage() {
  const shopProducts = await getActiveProducts()

  return (
    <div className="min-h-screen pt-24">
      <div className="container max-w-7xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="text-center mb-16">
          <p className="eyebrow justify-center mb-4">Koleksi</p>
          <h1 className="font-display text-[clamp(2.5rem,6vw,4rem)] text-cream mb-4">
            Temukan Wangi Khasmu
          </h1>
          <p className="font-sans text-cream/60 text-base max-w-xl mx-auto">
            Extrait De Parfum dengan karakter berbeda-beda — semuanya pekat, tahan lama, dan siap jadi ciri khasmu.
          </p>
        </div>

        <Suspense fallback={<ShopSkeleton />}>
          <ShopClient products={shopProducts} />
        </Suspense>
      </div>
    </div>
  )
}

function ShopSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="animate-pulse">
          <div className="aspect-[3/4] bg-obsidian-3 mb-4" />
          <div className="h-3 bg-obsidian-3 w-2/3 mb-2" />
          <div className="h-5 bg-obsidian-3 w-1/2 mb-2" />
          <div className="h-4 bg-obsidian-3 w-1/3" />
        </div>
      ))}
    </div>
  )
}

