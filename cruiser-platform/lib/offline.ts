import { eq } from 'drizzle-orm'
import { getDb } from '@/lib/db/index'
import { adminSettings } from '@/lib/db/schema'

/**
 * Units the store sold outside the website (offline, bazaars, marketplaces),
 * entered by the admin from their own sales records. Added to website sales
 * in the store's "terjual" total.
 */
export const OFFLINE_SOLD_KEY = 'offline_sold_total'

export async function getOfflineSoldTotal(db?: Awaited<ReturnType<typeof getDb>>): Promise<number> {
  try {
    const conn = db ?? (await getDb())
    const rows = await conn.select().from(adminSettings).where(eq(adminSettings.key, OFFLINE_SOLD_KEY)).limit(1)
    const n = Math.floor(Number(rows[0]?.value ?? 0))
    return Number.isFinite(n) && n > 0 ? n : 0
  } catch (e) {
    console.error('getOfflineSoldTotal failed:', e)
    return 0
  }
}
