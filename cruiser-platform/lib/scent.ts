import type { Product } from '@/types'

/**
 * Friendly Indonesian labels for the scent "DNA" tags admins enter on a product.
 * Unknown tags are shown as-is, so a new scent with new tags still works.
 */
const DNA_LABELS: Record<string, string> = {
  fresh: 'Segar',
  sweet: 'Manis',
  addictive: 'Bikin nagih',
  warm: 'Hangat',
  sensual: 'Sensual',
  deep: 'Misterius',
  creamy: 'Creamy',
  comforting: 'Menenangkan',
  floral: 'Floral',
  fruity: 'Buah',
  woody: 'Woody',
  spicy: 'Rempah',
  citrus: 'Citrus',
  musky: 'Musky',
  clean: 'Bersih',
  soft: 'Lembut',
  elegant: 'Elegan',
  bold: 'Tegas',
}

/** Tags that describe a deal, not a smell. */
const NON_SCENT_TAGS = new Set(['best value', 'bestseller', 'new', 'limited'])

export function dnaLabel(tag: string) {
  return DNA_LABELS[tag.trim().toLowerCase()] ?? tag
}

export function scentTags(p: Pick<Product, 'dna'>) {
  return p.dna.filter((t) => !NON_SCENT_TAGS.has(t.trim().toLowerCase()))
}

/** Image for mood tiles: the packaging shot if there is one, otherwise the best available. */
export function moodImage(p: Pick<Product, 'images'>) {
  const imgs = p.images ?? []
  return (
    imgs.find((i) => /packag|box|kemasan/i.test(i.url))?.url ??
    imgs[1]?.url ??
    imgs[0]?.url ??
    '/images/placeholder-product.jpg'
  )
}

export function primaryImage(p: Pick<Product, 'images'>) {
  const imgs = p.images ?? []
  return (imgs.find((i) => i.isPrimary) ?? imgs[0])?.url ?? '/images/placeholder-product.jpg'
}

export function topNotes(p: Pick<Product, 'scentNotes'>, n = 3) {
  const order = { top: 0, heart: 1, base: 2 } as const
  return [...p.scentNotes].sort((a, b) => order[a.type] - order[b.type]).slice(0, n).map((s) => s.name)
}

export function discountPct(p: Pick<Product, 'price' | 'comparePrice'>) {
  return p.comparePrice && p.comparePrice > p.price ? Math.round((1 - p.price / p.comparePrice) * 100) : 0
}
