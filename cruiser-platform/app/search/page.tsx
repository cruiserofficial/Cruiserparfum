import type { Metadata } from 'next'
import { Suspense } from 'react'
import { getActiveProducts } from '@/lib/products'
import { SearchClient } from './SearchClient'

export const metadata: Metadata = { title: 'Cari Produk' }
export const revalidate = 60

export default async function SearchPage() {
  const products = await getActiveProducts()
  return (
    <Suspense>
      <SearchClient products={products} />
    </Suspense>
  )
}
