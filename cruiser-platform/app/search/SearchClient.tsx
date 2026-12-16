'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Search, X } from 'lucide-react'
import type { Product } from '@/types'
import { ProductCard } from '@/components/shop/ProductCard'
import { dnaLabel, scentTags } from '@/lib/scent'

function matches(p: Product, q: string) {
  const hay = [
    p.name,
    p.tagline ?? '',
    p.description,
    ...p.dna,
    ...p.dna.map(dnaLabel),
    ...p.scentNotes.map((n) => n.name),
  ]
    .join(' ')
    .toLowerCase()
  return q
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => hay.includes(word))
}

export function SearchClient({ products }: { products: Product[] }) {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [input, setInput] = useState(searchParams.get('q') ?? '')
  const query = searchParams.get('q') ?? ''

  useEffect(() => setInput(searchParams.get('q') ?? ''), [searchParams])

  const results = useMemo(
    () => (query.trim() ? products.filter((p) => matches(p, query)) : products),
    [products, query],
  )

  // Popular words taken from the catalogue itself, so new scents add their own suggestions.
  const suggestions = useMemo(() => {
    const count = new Map<string, number>()
    for (const p of products) for (const d of scentTags(p)) count.set(d, (count.get(d) ?? 0) + 1)
    return [...count.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([w]) => w)
  }, [products])

  function submit(e: React.FormEvent) {
    e.preventDefault()
    router.push(input.trim() ? `/search?q=${encodeURIComponent(input.trim())}` : '/search')
  }

  return (
    <div className="min-h-screen pt-28 pb-20">
      <div className="container max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-10">
          <p className="eyebrow justify-center mb-3">Pencarian</p>
          <h1 className="font-display text-3xl md:text-4xl text-cream mb-6">Cari aroma favoritmu</h1>
          <form onSubmit={submit} className="relative max-w-xl mx-auto">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-cream/50" />
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Cari nama parfum, karakter, atau notes (mis. vanilla, segar)…"
              className="input-luxury !rounded-full pl-11 pr-10 py-4"
              autoFocus
            />
            {input && (
              <button
                type="button"
                onClick={() => {
                  setInput('')
                  router.push('/search')
                }}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-cream/50 hover:text-cream"
                aria-label="Hapus pencarian"
              >
                <X size={14} />
              </button>
            )}
          </form>
          {suggestions.length > 0 && (
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {suggestions.map((s) => (
                <Link
                  key={s}
                  href={`/search?q=${encodeURIComponent(s)}`}
                  className="rounded-full border border-cream/15 bg-obsidian-3 px-3 py-1.5 font-sans text-xs text-cream/70 hover:border-gold/50 hover:text-gold transition-colors"
                >
                  {dnaLabel(s)}
                </Link>
              ))}
            </div>
          )}
        </div>

        {query && (
          <p className="font-sans text-sm text-cream/60 mb-6">
            {results.length} hasil untuk <span className="text-cream font-medium">&ldquo;{query}&rdquo;</span>
          </p>
        )}

        {results.length === 0 ? (
          <div className="card p-12 text-center">
            <p className="font-sans text-sm text-cream">Belum ketemu yang cocok.</p>
            <p className="font-sans text-xs text-cream/55 mt-1 mb-6">Coba kata lain, atau lihat semua koleksi kami.</p>
            <Link href="/shop" className="btn-ink">Lihat Semua Produk</Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {results.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
