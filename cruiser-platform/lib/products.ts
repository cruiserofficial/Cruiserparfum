import { and, asc, eq, isNotNull, ne, sql } from 'drizzle-orm'
import { getDb } from '@/lib/db/index'
import { orderItems, orders, products, reviews } from '@/lib/db/schema'
import type { Product, ProductImage, ScentNote } from '@/types'
import { getOfflineData } from '@/lib/offline'

type ProductRow = typeof products.$inferSelect

function parse<T>(json: string | null | undefined, fallback: T): T {
  try {
    return json ? (JSON.parse(json) as T) : fallback
  } catch {
    return fallback
  }
}

export function rowToProduct(row: ProductRow): Product {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    tagline: row.tagline ?? null,
    description: row.description ?? '',
    story: row.story ?? null,
    categoryId: null,
    price: row.price,
    comparePrice: row.comparePrice ?? null,
    sku: row.sku,
    stock: row.stock,
    volumeMl: row.volumeMl,
    concentration: row.concentration,
    dna: parse<string[]>(row.dna, []),
    scentNotes: parse<ScentNote[]>(row.scentNotes, []),
    colorAccent: row.colorAccent,
    isFeatured: row.isFeatured,
    isBestseller: row.isBestseller,
    isNew: row.isNew,
    isActive: row.isActive,
    sortOrder: row.sortOrder,
    metaTitle: null,
    metaDesc: null,
    images: parse<ProductImage[]>(row.imagesJson, []),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  }
}

// Kept per Worker isolate so the layout and page don't each hit the
// database on every request. Admin changes show up within CACHE_MS.
const CACHE_MS = 30_000
let cached: { at: number; list: Product[] } | null = null
let inflight: Promise<Product[]> | null = null

type ProductStats = Pick<Product, 'avgRating' | 'reviewCount' | 'soldCount'>

/**
 * Real numbers only: units from orders whose payment the admin confirmed
 * (and that weren't cancelled) plus recorded offline sales, and the rating
 * of visible website and offline customer reviews.
 */
async function getProductStats(db: Awaited<ReturnType<typeof getDb>>): Promise<Map<string, ProductStats>> {
  const out = new Map<string, ProductStats>()
  try {
    const [sold, rated, offline] = await Promise.all([
      db
        .select({ productId: orderItems.productId, units: sql<number>`sum(${orderItems.quantity})` })
        .from(orderItems)
        .innerJoin(orders, eq(orders.id, orderItems.orderId))
        .where(and(isNotNull(orders.paymentConfirmedAt), ne(orders.status, 'cancelled')))
        .groupBy(orderItems.productId),
      db
        .select({
          productId: reviews.productId,
          sum: sql<number>`sum(${reviews.rating})`,
          n: sql<number>`count(*)`,
        })
        .from(reviews)
        .where(eq(reviews.isVisible, true))
        .groupBy(reviews.productId),
      getOfflineData(db),
    ])

    const units = new Map<string, number>()
    for (const s of sold) units.set(s.productId, Number(s.units) || 0)
    for (const [id, n] of Object.entries(offline.sales)) {
      if (Number(n) > 0) units.set(id, (units.get(id) ?? 0) + Math.floor(Number(n)))
    }

    const ratings = new Map<string, { sum: number; n: number }>()
    for (const r of rated) ratings.set(r.productId, { sum: Number(r.sum) || 0, n: Number(r.n) || 0 })
    for (const r of offline.reviews) {
      if (!r.isVisible) continue
      const cur = ratings.get(r.productId) ?? { sum: 0, n: 0 }
      ratings.set(r.productId, { sum: cur.sum + r.rating, n: cur.n + 1 })
    }

    for (const [id, n] of units) out.set(id, { soldCount: n })
    for (const [id, { sum, n }] of ratings) {
      if (!n) continue
      out.set(id, { ...out.get(id), avgRating: Math.round((sum / n) * 10) / 10, reviewCount: n })
    }
  } catch (e) {
    console.error('getProductStats failed:', e)
  }
  return out
}

/** All active products, in the admin's sort order. Empty list if the DB is unreachable. */
export async function getActiveProducts(): Promise<Product[]> {
  if (cached && Date.now() - cached.at < CACHE_MS) return cached.list
  if (inflight) return inflight
  inflight = (async () => {
    try {
      const db = await getDb()
      const rows = await db.select().from(products).where(eq(products.isActive, true)).orderBy(asc(products.sortOrder))
      const stats = await getProductStats(db)
      const list = rows.map((r) => {
        const p = rowToProduct(r)
        const st = stats.get(p.id)
        return st ? { ...p, ...st } : p
      })
      cached = { at: Date.now(), list }
      return list
    } catch (e) {
      console.error('getActiveProducts failed:', e)
      return cached?.list ?? []
    } finally {
      inflight = null
    }
  })()
  return inflight
}

export function isBundle(p: Pick<Product, 'slug' | 'name'>) {
  return p.slug.includes('bundle') || p.name.toLowerCase().includes('bundle')
}

/** Lightweight shape for menus, search and links. */
export interface ProductLink {
  name: string
  slug: string
  isBundle: boolean
}

export function toLinks(list: Product[]): ProductLink[] {
  return list.map((p) => ({ name: p.name, slug: p.slug, isBundle: isBundle(p) }))
}
