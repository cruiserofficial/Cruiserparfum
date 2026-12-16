import { NextRequest, NextResponse } from 'next/server'
import { eq } from 'drizzle-orm'
import { auth } from '@/auth'
import { getDb } from '@/lib/db/index'
import { orders } from '@/lib/db/schema'
import { canReviewOrder, reviewLink } from '@/lib/review-link'

/** Admin-only: the review link to send to one order's buyer. */
export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user || session.user.role !== 'admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  try {
    const { orderId } = (await req.json()) as { orderId?: string }
    if (!orderId) return NextResponse.json({ error: 'orderId wajib diisi' }, { status: 400 })
    const db = await getDb()
    const rows = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1)
    const order = rows[0]
    if (!order) return NextResponse.json({ error: 'Pesanan tidak ditemukan' }, { status: 404 })
    if (!canReviewOrder(order)) {
      return NextResponse.json({ error: 'Pesanan harus sudah dibayar dan dikirim' }, { status: 400 })
    }
    return NextResponse.json({ url: await reviewLink(order.id) })
  } catch (e) {
    console.error('POST /api/admin/review-link error:', e)
    return NextResponse.json({ error: 'Gagal membuat link ulasan' }, { status: 500 })
  }
}
