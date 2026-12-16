import { SITE } from '@/lib/constants'

/**
 * Signed links that let the buyer of one order review its products without
 * logging in (guest checkouts have no account). The token is an HMAC of the
 * order id, so it can't be guessed or reused for another order.
 */
async function hmac(orderId: string): Promise<string> {
  const secret = process.env.AUTH_SECRET
  if (!secret) throw new Error('AUTH_SECRET is not set')
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`review:${orderId}`))
  return Array.from(new Uint8Array(sig).slice(0, 16), (b) => b.toString(16).padStart(2, '0')).join('')
}

export async function reviewToken(orderId: string): Promise<string> {
  return hmac(orderId)
}

export async function verifyReviewToken(orderId: string, token: string | null | undefined): Promise<boolean> {
  if (!token) return false
  const expected = await hmac(orderId)
  if (expected.length !== token.length) return false
  let diff = 0
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ token.charCodeAt(i)
  return diff === 0
}

export async function reviewLink(orderId: string): Promise<string> {
  return `${SITE.url}/ulasan/${encodeURIComponent(orderId)}?t=${await reviewToken(orderId)}`
}

/** An order can be reviewed once payment is confirmed and it's on its way or delivered. */
export function canReviewOrder(o: { paymentConfirmedAt: string | null; status: string }): boolean {
  return !!o.paymentConfirmedAt && (o.status === 'shipped' || o.status === 'delivered')
}
