'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, Loader2, Star } from 'lucide-react'
import toast from 'react-hot-toast'

export interface ReviewableItem {
  productId: string
  name: string
  imageUrl: string | null
}

const LABELS = ['', 'Kurang', 'Lumayan', 'Bagus', 'Suka banget', 'Sempurna']

function ItemForm({ orderId, token, item, onDone }: { orderId: string; token: string; item: ReviewableItem; onDone: () => void }) {
  const [rating, setRating] = useState(0)
  const [hover, setHover] = useState(0)
  const [body, setBody] = useState('')
  const [sending, setSending] = useState(false)
  const shown = hover || rating

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!rating) return toast.error('Pilih bintang dulu ya')
    if (body.trim().length < 5) return toast.error('Tulis ulasan minimal 5 karakter')
    setSending(true)
    try {
      const res = await fetch('/api/reviews/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, token, productId: item.productId, rating, body: body.trim() }),
      })
      const data = (await res.json().catch(() => ({}))) as { error?: string }
      if (!res.ok) throw new Error(data.error ?? 'Gagal mengirim ulasan')
      toast.success('Terima kasih atas ulasannya!')
      onDone()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal mengirim ulasan')
    } finally {
      setSending(false)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <div className="flex items-center gap-1" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <motion.button
              key={n}
              type="button"
              whileTap={{ scale: 0.8 }}
              whileHover={{ scale: 1.15 }}
              onMouseEnter={() => setHover(n)}
              onClick={() => setRating(n)}
              aria-label={`${n} bintang`}
              className="p-1"
            >
              <Star size={30} className={n <= shown ? 'text-gold fill-gold' : 'text-cream/20'} strokeWidth={1.4} />
            </motion.button>
          ))}
          <span className="ml-2 font-sans text-sm text-cream/60">{LABELS[shown]}</span>
        </div>
      </div>
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        maxLength={1000}
        rows={4}
        placeholder="Wanginya gimana? Tahan berapa lama? Cocok dipakai kapan?"
        className="input-luxury w-full text-sm resize-none"
      />
      <button type="submit" disabled={sending} className="btn-ink w-full py-3.5 inline-flex items-center justify-center gap-2">
        {sending && <Loader2 size={15} className="animate-spin" />}
        Kirim Ulasan
      </button>
    </form>
  )
}

export function ReviewOrderForm({
  orderId,
  token,
  items,
  reviewed,
}: {
  orderId: string
  token: string
  items: ReviewableItem[]
  reviewed: string[]
}) {
  const [done, setDone] = useState<Set<string>>(new Set(reviewed))
  const allDone = items.length > 0 && items.every((i) => done.has(i.productId))

  return (
    <div className="space-y-5">
      {items.map((item) => (
        <div key={item.productId} className="rounded-2xl border border-cream/10 bg-obsidian-2 p-5 sm:p-6 shadow-sm">
          <div className="flex items-center gap-4 mb-4">
            {item.imageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={item.imageUrl} alt="" className="h-16 w-16 rounded-xl object-cover bg-obsidian-3" />
            )}
            <p className="font-display text-xl text-cream">{item.name}</p>
          </div>
          <AnimatePresence mode="wait" initial={false}>
            {done.has(item.productId) ? (
              <motion.p
                key="done"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2 font-sans text-sm text-emerald-700"
              >
                <CheckCircle2 size={16} /> Ulasan terkirim. Terima kasih!
              </motion.p>
            ) : (
              <motion.div key="form" exit={{ opacity: 0, y: -8 }}>
                <ItemForm
                  orderId={orderId}
                  token={token}
                  item={item}
                  onDone={() => setDone((prev) => new Set(prev).add(item.productId))}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
      {allDone && (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center pt-4">
          <p className="font-display text-2xl text-cream mb-2">Terima kasih! 🤍</p>
          <p className="font-sans text-sm text-cream/60 mb-6">Ulasanmu sudah tampil di halaman produk.</p>
          <a href="/shop" className="btn-luxury inline-flex px-6 py-3">Belanja Lagi</a>
        </motion.div>
      )}
    </div>
  )
}
