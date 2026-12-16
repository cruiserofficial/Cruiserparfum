import { NextRequest, NextResponse } from 'next/server'
import { and, eq } from 'drizzle-orm'
import { z } from 'zod'
import { getDb } from '@/lib/db/index'
import { orderItems, orders, reviews } from '@/lib/db/schema'
import { canReviewOrder, verifyReviewToken } from '@/lib/review-link'

const schema = z.object({
  orderId: z.string().min(1),
  token: z.string().min(1),
  productId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  body: z.string().trim().min(5).max(1000),
})

/** Review from the signed link sent to the buyer; works for guest orders too. */
export async function POST(req: NextRequest) {
  try {
    const data = schema.parse(await req.json())
    if (!(await verifyReviewToken(data.orderId, data.token))) {
      return NextResponse.json({ error: 'Link ulasan tidak valid' }, { status: 403 })
    }

    const db = await getDb()
    const order = (await db.select().from(orders).where(eq(orders.id, data.orderId)).limit(1))[0]
    if (!order || !canReviewOrder(order)) {
      return NextResponse.json({ error: 'Pesanan ini belum bisa diulas' }, { status: 400 })
    }

    const item = await db
      .select()
      .from(orderItems)
      .where(and(eq(orderItems.orderId, order.id), eq(orderItems.productId, data.productId)))
      .limit(1)
    if (!item[0]) return NextResponse.json({ error: 'Produk ini tidak ada di pesanan' }, { status: 400 })

    const already = await db
      .select({ id: reviews.id })
      .from(reviews)
      .where(and(eq(reviews.orderId, order.id), eq(reviews.productId, data.productId)))
      .limit(1)
    if (already[0]) return NextResponse.json({ error: 'Produk ini sudah kamu ulas' }, { status: 400 })

    const now = new Date().toISOString()
    await db.insert(reviews).values({
      id: crypto.randomUUID(),
      orderId: order.id,
      productId: data.productId,
      userId: order.userId ?? `guest:${order.id}`,
      customerName: order.recipient,
      rating: data.rating,
      title: null,
      body: data.body,
      isVisible: true,
      createdAt: now,
    })
    // Reviewing means the parcel arrived.
    if (!order.customerConfirmedAt) {
      await db.update(orders).set({ customerConfirmedAt: now, updatedAt: now }).where(eq(orders.id, order.id))
    }
    return NextResponse.json({ ok: true })
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: 'Tulis ulasan minimal 5 karakter' }, { status: 400 })
    }
    console.error('POST /api/reviews/order error:', e)
    return NextResponse.json({ error: 'Gagal mengirim ulasan' }, { status: 500 })
  }
}
