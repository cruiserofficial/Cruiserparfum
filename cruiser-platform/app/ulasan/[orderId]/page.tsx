import type { Metadata } from 'next'
import Link from 'next/link'
import { eq } from 'drizzle-orm'
import { getDb } from '@/lib/db/index'
import { orderItems, orders, reviews } from '@/lib/db/schema'
import { canReviewOrder, verifyReviewToken } from '@/lib/review-link'
import { ReviewOrderForm, type ReviewableItem } from './ReviewOrderForm'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Beri Ulasan',
  robots: { index: false, follow: false },
}

interface Props {
  params: Promise<{ orderId: string }>
  searchParams: Promise<{ t?: string }>
}

function Notice({ title, text }: { title: string; text: string }) {
  return (
    <div className="min-h-screen pt-32 pb-20 px-6">
      <div className="max-w-md mx-auto text-center">
        <h1 className="font-display text-3xl text-cream mb-3">{title}</h1>
        <p className="font-sans text-cream/60 mb-8">{text}</p>
        <Link href="/shop" className="btn-luxury inline-flex px-6 py-3">
          Lihat Koleksi
        </Link>
      </div>
    </div>
  )
}

export default async function ReviewOrderPage({ params, searchParams }: Props) {
  const { orderId } = await params
  const { t } = await searchParams

  if (!(await verifyReviewToken(orderId, t).catch(() => false))) {
    return <Notice title="Link tidak valid" text="Link ulasan ini tidak valid. Coba buka lagi dari pesan WhatsApp kami." />
  }

  const db = await getDb()
  const order = (await db.select().from(orders).where(eq(orders.id, orderId)).limit(1))[0]
  if (!order || !canReviewOrder(order)) {
    return <Notice title="Belum bisa diulas" text="Pesanan ini belum dikirim. Kamu bisa memberi ulasan setelah paketnya dalam perjalanan." />
  }

  const [items, done] = await Promise.all([
    db.select().from(orderItems).where(eq(orderItems.orderId, order.id)),
    db.select({ productId: reviews.productId }).from(reviews).where(eq(reviews.orderId, order.id)),
  ])

  // One entry per product, even if it appears on several lines.
  const seen = new Set<string>()
  const list: ReviewableItem[] = []
  for (const it of items) {
    if (seen.has(it.productId)) continue
    seen.add(it.productId)
    list.push({ productId: it.productId, name: it.name, imageUrl: it.imageUrl })
  }

  const firstName = order.recipient.trim().split(/\s+/)[0]

  return (
    <div className="min-h-screen pt-28 pb-20 px-4 sm:px-6">
      <div className="max-w-xl mx-auto">
        <div className="text-center mb-10">
          <p className="eyebrow justify-center mb-3">Pesanan {order.number}</p>
          <h1 className="font-display text-[clamp(2rem,6vw,2.75rem)] leading-tight text-cream mb-3">
            Hai {firstName}, gimana wanginya?
          </h1>
          <p className="font-sans text-cream/60">
            Ceritakan pengalamanmu. Ulasanmu tampil di halaman produk dan membantu pembeli lain memilih.
          </p>
        </div>
        <ReviewOrderForm
          orderId={order.id}
          token={t!}
          items={list}
          reviewed={done.map((d) => d.productId)}
        />
      </div>
    </div>
  )
}
