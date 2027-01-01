export const PRODUCT_STATUSES = ['DRAFT', 'PUBLISHED'] as const
export type ProductStatus = (typeof PRODUCT_STATUSES)[number]

/** The category or brand of a product. */
export type Reference = { id: number; name: string; slug: string }

export type ProductSummary = {
  id: number
  name: string
  slug: string
  status: ProductStatus
  categoryName: string | null
  brandName: string | null
  variantCount: number
  minPriceVnd: number | null
  maxPriceVnd: number | null
  updatedAt: string
}

export type OptionGroup = {
  id: number
  name: string
  options: { id: number; name: string }[]
}

export type Variant = {
  id: number
  /** Goes up with every change. An edit form sends back the one it was opened with. */
  version: number
  sku: string
  priceVnd: number
  optionIds: number[]
}

export type VariantSummary = {
  id: number
  sku: string
  priceVnd: number
  optionNames: string[]
  productId: number
  productName: string
  productStatus: ProductStatus
  updatedAt: string
}

export type Product = {
  id: number
  /** Goes up with every change. An edit form sends back the one it was opened with. */
  version: number
  name: string
  slug: string
  /** HTML that the API has made safe to show. */
  description: string | null
  status: ProductStatus
  category: Reference | null
  brand: Reference | null
  seoTitle: string | null
  seoDescription: string | null
  createdAt: string
  updatedAt: string
  optionGroups: OptionGroup[]
  variants: Variant[]
}

/** What the admin types in the product form. Empty texts are stored as null. */
export type ProductDetails = {
  name: string
  slug: string
  description: string
  categoryId: number | null
  brandId: number | null
  seoTitle: string
  seoDescription: string
}

export type EditedProduct = ProductDetails & Pick<Product, 'version'>

export type NewOptionGroup = { name: string; options: string[] }
export type NewVariant = Omit<Variant, 'id' | 'version'>
export type EditedVariant = Pick<Variant, 'version' | 'sku' | 'priceVnd'>
