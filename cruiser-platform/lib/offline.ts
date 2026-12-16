import { inArray } from 'drizzle-orm'
import { getDb } from '@/lib/db/index'
import { adminSettings } from '@/lib/db/schema'

/**
 * Sales and reviews from real customers who bought outside the website
 * (bazaar, store, direct). The admin records them; the site labels them as
 * offline so they're never passed off as website orders.
 */
export const OFFLINE_SALES_KEY = 'offline_sales'
export const OFFLINE_REVIEWS_KEY = 'offline_reviews'

/** Units sold offline, by product id. */
export type OfflineSales = Record<string, number>

export interface OfflineReview {
  id: string
  productId: string
  customerName: string
  rating: number
  body: string
  /** ISO date the customer gave the review. */
  date: string
  isVisible: boolean
}

export async function getOfflineData(db?: Awaited<ReturnType<typeof getDb>>): Promise<{
  sales: OfflineSales
  reviews: OfflineReview[]
}> {
  try {
    const conn = db ?? (await getDb())
    const rows = await conn
      .select()
      .from(adminSettings)
      .where(inArray(adminSettings.key, [OFFLINE_SALES_KEY, OFFLINE_REVIEWS_KEY]))
    let sales: OfflineSales = {}
    let reviews: OfflineReview[] = []
    for (const r of rows) {
      try {
        if (r.key === OFFLINE_SALES_KEY) sales = JSON.parse(r.value) as OfflineSales
        if (r.key === OFFLINE_REVIEWS_KEY) reviews = JSON.parse(r.value) as OfflineReview[]
      } catch {
        // ignore a malformed value
      }
    }
    return { sales, reviews: Array.isArray(reviews) ? reviews : [] }
  } catch (e) {
    console.error('getOfflineData failed:', e)
    return { sales: {}, reviews: [] }
  }
}
