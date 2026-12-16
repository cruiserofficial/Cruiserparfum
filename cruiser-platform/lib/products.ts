import { and, asc, eq, isNotNull, ne, sql } from 'drizzle-orm'
import { getDb } from '@/lib/db/index'
import { orderItems, orders, products, reviews } from '@/lib/db/schema'
import type { Product, ProductImage, ScentNote } from '@/types'
import { getOfflineSoldTotal } from '@/lib/offline'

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
let cached: { at: number; list: Product[]; offlineSold: number } | null = null
let inflight: Promise<Product[]> | null = null

type ProductStats = Pick<Product, 'avgRating' | 'reviewCount' | 'soldCount'>

/**
 * Real numbers only: units from orders whose payment the admin confirmed
 * (and that weren't cancelled), and the rating of visible customer reviews.
 */
async function getProductStats(db: Awaited<ReturnType<typeof getDb>>): Promise<Map<string, ProductStats>> {
  const out = new Map<string, ProductStats>()
  try {
    const [sold, rated] = await Promise.all([
      db
        .select({ productId: orderItems.productId, units: sql<number>`sum(${orderItems.quantity})` })
        .from(orderItems)
        .innerJoin(orders, eq(orders.id, orderItems.orderId))
        .where(and(isNotNull(orders.paymentConfirmedAt), ne(orders.status, 'cancelled')))
        .groupBy(orderItems.productId),
      db
        .select({
          productId: reviews.productId,
          avg: sql<number>`avg(${reviews.rating})`,
          n: sql<number>`count(*)`,
        })
        .from(reviews)
        .where(eq(reviews.isVisible, true))
        .groupBy(reviews.productId),
    ])
    for (const s of sold) out.set(s.productId, { soldCount: Number(s.units) || 0 })
    for (const r of rated) {
      out.set(r.productId, {
        ...out.get(r.productId),
        avgRating: Math.round(Number(r.avg) * 10) / 10,
        reviewCount: Number(r.n) || 0,
      })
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
      const [stats, offlineSold] = await Promise.all([getProductStats(db), getOfflineSoldTotal(db)])
      const list = rows.map((r) => {
        const p = rowToProduct(r)
        const st = stats.get(p.id)
        return st ? { ...p, ...st } : p
      })
      cached = { at: Date.now(), list, offlineSold }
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

/**
 * Units sold across the store: website sales of every active product plus the
 * offline sales the admin recorded in Pengaturan.
 */
export async function getStoreSoldTotal(): Promise<number> {
  const list = await getActiveProducts()
  return list.reduce((n, p) => n + (p.soldCount ?? 0), 0) + (cached?.offlineSold ?? 0)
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
