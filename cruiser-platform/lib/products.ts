import { asc, eq } from 'drizzle-orm'
import { getDb } from '@/lib/db/index'
import { products } from '@/lib/db/schema'
import type { Product, ProductImage, ScentNote } from '@/types'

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

/** All active products, in the admin's sort order. Empty list if the DB is unreachable. */
export async function getActiveProducts(): Promise<Product[]> {
  if (cached && Date.now() - cached.at < CACHE_MS) return cached.list
  if (inflight) return inflight
  inflight = (async () => {
    try {
      const db = await getDb()
      const rows = await db.select().from(products).where(eq(products.isActive, true)).orderBy(asc(products.sortOrder))
      const list = rows.map(rowToProduct)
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
