'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { AlertTriangle, Loader2, Minus, Plus, Save } from 'lucide-react'
import toast from 'react-hot-toast'

/** Same threshold the dashboard uses for "Stok menipis". */
const LOW_STOCK = 10

interface InventoryProduct {
  id: string
  name: string
  slug: string
  sku: string
  stock: number
  isActive: boolean
  colorAccent: string | null
  images: Array<{ url: string }>
}

export default function InventoryPage() {
  const [products, setProducts] = useState<InventoryProduct[] | null>(null)
  const [draft, setDraft] = useState<Record<string, number>>({})
  const [saving, setSaving] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/admin/products')
      .then(async (r) => {
        if (!r.ok) throw new Error()
        return (await r.json()) as { products: InventoryProduct[] }
      })
      .then((d) => setProducts(d.products))
      .catch(() => {
        toast.error('Gagal memuat data stok')
        setProducts([])
      })
  }, [])

  async function save(p: InventoryProduct) {
    const stock = draft[p.id]
    if (stock === undefined || stock === p.stock) return
    setSaving(p.id)
    try {
      const res = await fetch(`/api/admin/products/${p.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stock }),
      })
      if (!res.ok) throw new Error()
      setProducts((prev) => prev?.map((x) => (x.id === p.id ? { ...x, stock } : x)) ?? prev)
      setDraft((prev) => {
        const next = { ...prev }
        delete next[p.id]
        return next
      })
      toast.success(`Stok ${p.name} disimpan: ${stock} unit`)
    } catch {
      toast.error(`Gagal menyimpan stok ${p.name}`)
    } finally {
      setSaving(null)
    }
  }

  if (products === null) {
    return (
      <div className="flex items-center gap-2 font-sans text-sm text-cream/55">
        <Loader2 size={16} className="animate-spin" /> Memuat stok…
      </div>
    )
  }

  const active = products.filter((p) => p.isActive)
  const totalStock = active.reduce((s, p) => s + p.stock, 0)
  const lowStock = active.filter((p) => p.stock <= LOW_STOCK)
  const maxStock = Math.max(100, ...active.map((p) => p.stock))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl text-cream">Stok</h1>
        <p className="font-sans text-xs text-cream/55 mt-1">
          {totalStock.toLocaleString('id-ID')} unit tersedia dari {active.length} produk aktif
        </p>
      </div>

      {lowStock.length > 0 && (
        <div className="flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <AlertTriangle size={16} className="text-amber-600 flex-shrink-0" />
          <p className="font-sans text-sm text-amber-800">
            <strong>{lowStock.map((p) => p.name).join(', ')}</strong> stoknya tinggal {LOW_STOCK} atau kurang — segera restock.
          </p>
        </div>
      )}

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead>
              <tr>
                {['Produk', 'Stok', 'Ubah stok', ''].map((h) => (
                  <th key={h} className="px-5 py-3 text-left font-sans uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-cream/[0.06]">
              {products.map((p) => {
                const value = draft[p.id] ?? p.stock
                const dirty = draft[p.id] !== undefined && draft[p.id] !== p.stock
                const low = p.stock <= LOW_STOCK
                return (
                  <tr key={p.id} className={p.isActive ? '' : 'opacity-50'}>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-lg bg-obsidian-2">
                          {p.images[0]?.url && (
                            <Image src={p.images[0].url} alt={p.name} fill className="object-cover" sizes="48px" />
                          )}
                        </div>
                        <div>
                          <Link href={`/admin/products/${p.id}/edit`} className="font-sans text-sm font-medium text-cream hover:text-gold">
                            {p.name}
                          </Link>
                          <p className="font-sans text-[11px] text-cream/50">
                            {p.sku}
                            {!p.isActive && ' · nonaktif'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 w-56">
                      <div className="flex items-center justify-between font-sans text-xs mb-1.5">
                        <span className={`font-semibold tabular-nums ${p.stock === 0 ? 'text-red-600' : low ? 'text-amber-700' : 'text-cream'}`}>
                          {p.stock} unit
                        </span>
                        {p.stock === 0 ? (
                          <span className="rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-medium text-red-700">Habis</span>
                        ) : low ? (
                          <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-700">Menipis</span>
                        ) : null}
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-obsidian-4/70">
                        <div
                          className={`h-full rounded-full ${p.stock === 0 ? 'bg-red-500' : low ? 'bg-amber-500' : 'bg-emerald-500'}`}
                          style={{ width: `${Math.min((p.stock / maxStock) * 100, 100)}%` }}
                        />
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="inline-flex items-center rounded-lg border border-cream/15 bg-obsidian-3">
                        <button
                          type="button"
                          onClick={() => setDraft((d) => ({ ...d, [p.id]: Math.max(0, value - 1) }))}
                          className="p-2.5 text-cream/60 hover:text-cream"
                          aria-label="Kurangi"
                        >
                          <Minus size={14} />
                        </button>
                        <input
                          type="number"
                          min={0}
                          value={value}
                          onChange={(e) => setDraft((d) => ({ ...d, [p.id]: Math.max(0, Number(e.target.value) || 0) }))}
                          onKeyDown={(e) => e.key === 'Enter' && save(p)}
                          className="!w-20 !rounded-none !border-0 !bg-transparent text-center font-sans text-sm text-cream tabular-nums focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setDraft((d) => ({ ...d, [p.id]: value + 1 }))}
                          className="p-2.5 text-cream/60 hover:text-cream"
                          aria-label="Tambah"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => save(p)}
                        disabled={!dirty || saving === p.id}
                        className="btn-ink !px-4 !py-2 inline-flex items-center gap-1.5 disabled:opacity-30"
                      >
                        {saving === p.id ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
                        Simpan
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
