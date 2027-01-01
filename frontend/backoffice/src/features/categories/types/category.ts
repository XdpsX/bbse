export type Category = {
  id: number
  /** Goes up with every change. An edit form sends back the one it was opened with. */
  version: number
  parentId: number | null
  /** Customers do not see it either when a category above it is hidden. */
  visible: boolean
  name: string
  slug: string
  seoTitle: string | null
  seoDescription: string | null
  updatedAt: string
}

/** Where a category is in the tree. */
export type Place = Pick<Category, 'id' | 'parentId'>

/** What the admin types in the category form. Empty texts are stored as null. */
export type CategoryDetails = {
  name: string
  slug: string
  parentId: number | null
  visible: boolean
  seoTitle: string
  seoDescription: string
}

export type EditedCategory = CategoryDetails & Pick<Category, 'version'>
