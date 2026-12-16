import type { Metadata } from 'next'
import { HeroSection } from '@/components/home/HeroSection'
import { ProductsShowcase } from '@/components/home/ProductsShowcase'
import { BrandStory } from '@/components/home/BrandStory'
import { Testimonials, type HomeReview, type ReviewStats } from '@/components/home/Testimonials'
import { TrustBar } from '@/components/home/TrustBar'
import { FAQ } from '@/components/home/FAQ'
import { SITE } from '@/lib/constants'
import { getActiveProducts, getStoreSoldTotal, isBundle } from '@/lib/products'
import { discountPct } from '@/lib/scent'
import { getDb } from '@/lib/db/index'
import { products, reviews } from '@/lib/db/schema'
import { and, desc, eq, gte, sql } from 'drizzle-orm'

export const revalidate = 30

export const metadata: Metadata = {
  title: `${SITE.name} — ${SITE.tagline}`,
  description: SITE.description,
  alternates: { canonical: SITE.url },
}

function OrganizationSchema() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE.name,
    url: SITE.url,
    logo: `${SITE.url}/images/logo.png`,
    description: SITE.description,
    sameAs: [SITE.instagram, SITE.shopee],
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      email: SITE.email,
    },
  }
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}

function WebsiteSchema() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE.name,
    url: SITE.url,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${SITE.url}/shop?search={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  }
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}

async function getHomeReviews(): Promise<{ reviews: HomeReview[]; stats: ReviewStats }> {
  try {
    const db = await getDb()
    const rows = await db
      .select({
        id: reviews.id,
        customerName: reviews.customerName,
        rating: reviews.rating,
        title: reviews.title,
        body: reviews.body,
        createdAt: reviews.createdAt,
        productName: products.name,
        productSlug: products.slug,
      })
      .from(reviews)
      .innerJoin(products, eq(reviews.productId, products.id))
      .where(and(eq(reviews.isVisible, true), gte(reviews.rating, 4)))
      .orderBy(desc(reviews.createdAt))
      .limit(6)

    const [agg] = await db
      .select({ count: sql<number>`count(*)`, average: sql<number>`coalesce(avg(${reviews.rating}), 0)` })
      .from(reviews)
      .where(eq(reviews.isVisible, true))

    return {
      reviews: rows,
      stats: { count: Number(agg?.count ?? 0), average: Number(agg?.average ?? 0) },
    }
  } catch (e) {
    console.error('Home page: failed to load reviews:', e)
    return { reviews: [], stats: { count: 0, average: 0 } }
  }
}

export default async function HomePage() {
  const [dbProducts, homeReviews] = await Promise.all([getActiveProducts(), getHomeReviews()])
  const singles = dbProducts.filter((p) => !isBundle(p))
  const startingPrice = singles.length ? Math.min(...singles.map((p) => p.price)) : undefined
  const maxDiscount = Math.max(0, ...dbProducts.map(discountPct))
  const totalSold = await getStoreSoldTotal()

  return (
    <>
      <OrganizationSchema />
      <WebsiteSchema />
      <HeroSection startingPrice={startingPrice} maxDiscount={maxDiscount} totalSold={totalSold} />
      <TrustBar />
      <ProductsShowcase products={dbProducts} />
      <BrandStory />
      <Testimonials reviews={homeReviews.reviews} stats={homeReviews.stats} />
      <FAQ />
    </>
  )
}

