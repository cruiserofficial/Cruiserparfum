import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ProductPageContent } from '@/components/product/ProductPageContent'
import { ProductReviews } from '@/components/product/ProductReviews'
import { RelatedProducts } from '@/components/product/RelatedProducts'
import { SITE } from '@/lib/constants'
import type { Product } from '@/types'
import { getDb } from '@/lib/db/index'
import { products } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { getActiveProducts, isBundle, rowToProduct } from '@/lib/products'

export const revalidate = 30

interface Props {
  params: Promise<{ slug: string }>
}

async function getProductBySlug(slug: string): Promise<Product | null> {
  const active = (await getActiveProducts()).find((p) => p.slug === slug)
  if (active) return active
  // Hidden products stay reachable by direct link, without stats.
  try {
    const db = await getDb()
    const rows = await db.select().from(products).where(eq(products.slug, slug)).limit(1)
    return rows[0] ? rowToProduct(rows[0]) : null
  } catch (e) {
    console.error('getProductBySlug error:', e)
    return null
  }
}

export async function generateStaticParams() {
  // Pre-render whatever is in the catalogue; new products render on first visit.
  const list = await getActiveProducts()
  return list.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) return {}

  const title = product.metaTitle ?? `CRUISER ${product.name.toUpperCase()} — ${product.tagline}`
  const description =
    product.metaDesc ??
    `${product.name} by CRUISER — ${product.dna?.join(', ')} Extrait De Parfum. ${product.description}`

  const imageUrl = product.images?.[0]?.url ?? '/og-image.jpg'

  return {
    title,
    description,
    alternates: { canonical: `${SITE.url}/products/${slug}` },
    openGraph: {
      title,
      description,
      url: `${SITE.url}/products/${slug}`,
      type: 'website',
      images: [{ url: imageUrl, width: 800, height: 800, alt: title }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [imageUrl] },
  }
}

function ProductSchema({ product }: { product: Product }) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `CRUISER ${product.name.toUpperCase()}`,
    description: product.description,
    brand: { '@type': 'Brand', name: 'CRUISER' },
    image: product.images?.map((img) => `${SITE.url}${img.url}`) ?? [],
    sku: product.sku,
    offers: {
      '@type': 'Offer',
      price: product.price,
      priceCurrency: 'IDR',
      availability:
        product.stock > 0
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
      url: `${SITE.url}/products/${product.slug}`,
      seller: { '@type': 'Organization', name: 'CRUISER' },
    },
    aggregateRating:
      product.avgRating && product.reviewCount
        ? {
            '@type': 'AggregateRating',
            ratingValue: product.avgRating,
            reviewCount: product.reviewCount,
          }
        : undefined,
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) notFound()

  const catalog = await getActiveProducts()
  const related = catalog.filter((p) => p.slug !== slug).slice(0, 3)
  const bundle = catalog.find(isBundle) ?? null

  return (
    <>
      <ProductSchema product={product} />
      <div className="min-h-screen pt-24">
        <div className="container max-w-7xl mx-auto px-6 py-12">
          <ProductPageContent baseProduct={product} bundle={bundle} />
          <ProductReviews productId={product.id} />
          <RelatedProducts products={related} currentSlug={slug} />
        </div>
      </div>
    </>
  )
}
