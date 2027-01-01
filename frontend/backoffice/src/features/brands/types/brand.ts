export type Brand = {
  id: number
  /** Goes up with every change. An edit form sends back the one it was opened with. */
  version: number
  name: string
  slug: string
  seoTitle: string | null
  seoDescription: string | null
  updatedAt: string
}

/** What the admin types in the brand form. Empty texts are stored as null. */
export type BrandDetails = {
  name: string
  slug: string
  seoTitle: string
  seoDescription: string
}

export type EditedBrand = BrandDetails & Pick<Brand, 'version'>
