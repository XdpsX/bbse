export type Category = {
  id: number
  parentId: number | null
  name: string
  slug: string
  seoTitle: string | null
  seoDescription: string | null
  updatedAt: string
}

/** What the admin types in the category form. Empty texts are stored as null. */
export type CategoryDetails = {
  name: string
  slug: string
  parentId: number | null
  seoTitle: string
  seoDescription: string
}
