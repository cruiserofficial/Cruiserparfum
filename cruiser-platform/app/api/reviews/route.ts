import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/db/index'
import { reviews } from '@/lib/db/schema'
import { and, desc, eq } from 'drizzle-orm'

function shortName(full: string) {
  const parts = full.trim().split(/\s+/)
  return parts.length > 1 ? `${parts[0]} ${parts[parts.length - 1][0].toUpperCase()}.` : parts[0]
}

export async function GET(req: NextRequest) {
  const productId = req.nextUrl.searchParams.get('productId')
  if (!productId) return NextResponse.json({ reviews: [] })

  try {
    const db = await getDb()
    const rows = await db.select().from(reviews)
      .where(and(eq(reviews.productId, productId), eq(reviews.isVisible, true)))
      .orderBy(desc(reviews.createdAt))

    // Public: no order or user ids, and only the first name plus an initial.
    return NextResponse.json({
      reviews: rows.map((r) => ({
        id: r.id,
        customerName: shortName(r.customerName),
        rating: r.rating,
        title: r.title,
        body: r.body,
        createdAt: r.createdAt,
      })),
    })
  } catch (e) {
    console.error('GET /api/reviews error:', e)
    return NextResponse.json({ reviews: [] })
  }
}
