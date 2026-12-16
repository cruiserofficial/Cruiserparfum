import { ProductGallery } from './ProductGallery'
import { ProductInfo } from './ProductInfo'
import { ScentNotes } from './ScentNotes'
import type { Product } from '@/types'

interface Props {
  baseProduct: Product
  bundle?: Product | null
}

export function ProductPageContent({ baseProduct, bundle }: Props) {
  return (
    <>
      {/* Product main */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 xl:gap-20 mb-24">
        <ProductGallery images={baseProduct.images ?? []} product={baseProduct} />
        <ProductInfo product={baseProduct} bundle={bundle} />
      </div>

      {/* Scent notes */}
      <ScentNotes notes={baseProduct.scentNotes} accent={baseProduct.colorAccent} />

      {/* Story */}
      {baseProduct.story && (
        <div className="py-16 max-w-2xl mx-auto text-center">
          <p className="eyebrow justify-center mb-4">Cerita di Balik Wangi</p>
          <h2 className="font-display text-3xl text-cream mb-6">
            Kisah {baseProduct.name}
          </h2>
          <p className="font-sans text-cream/65 text-lg leading-relaxed">
            {baseProduct.story}
          </p>
        </div>
      )}
    </>
  )
}
