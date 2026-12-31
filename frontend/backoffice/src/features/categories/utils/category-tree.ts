import type { Category } from '../types/category'

export type CategoryNode = {
  category: Category
  /** 0 at the top. */
  depth: number
  /** For example "Fashion / Shirts". */
  path: string
}

/** Puts each category right after its parent and keeps the given order among siblings. */
export function flattenTree(categories: Category[]): CategoryNode[] {
  function visit(parentId: number | null, depth: number, parentPath: string): CategoryNode[] {
    return categories
      .filter((category) => category.parentId === parentId)
      .flatMap((category) => {
        const path = parentPath + category.name
        return [{ category, depth, path }, ...visit(category.id, depth + 1, `${path} / `)]
      })
  }

  return visit(null, 0, '')
}

/** The tree without one category and everything below it, which are the places that category can move to. */
export function flattenTreeWithout(categories: Category[], removedId?: number): CategoryNode[] {
  return flattenTree(categories.filter((category) => category.id !== removedId))
}
