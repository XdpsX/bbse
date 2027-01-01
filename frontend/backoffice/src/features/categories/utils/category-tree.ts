import type { Category } from '../types/category'

/** Whether customers see a category, and if not, whether that is its own choice or that of a category above it. */
export type CategoryVisibility = 'visible' | 'hidden' | 'hiddenByParent'

export type CategoryNode = {
  category: Category
  /** 0 at the top. */
  depth: number
  /** For example "Fashion / Shirts". */
  path: string
  hasChildren: boolean
  visibility: CategoryVisibility
}

/** Puts each category right after its parent and keeps the given order among siblings. */
export function flattenTree(categories: Category[]): CategoryNode[] {
  function visit(parentId: number | null, depth: number, parentPath: string, isParentHidden: boolean): CategoryNode[] {
    return categories
      .filter((category) => category.parentId === parentId)
      .flatMap((category) => {
        const path = parentPath + category.name
        const visibility = !category.visible ? 'hidden' : isParentHidden ? 'hiddenByParent' : 'visible'
        const below = visit(category.id, depth + 1, `${path} / `, visibility !== 'visible')
        return [{ category, depth, path, hasChildren: below.length > 0, visibility }, ...below]
      })
  }

  return visit(null, 0, '', false)
}

/** The tree without one category and everything below it, which are the places that category can move to. */
export function flattenTreeWithout(categories: Category[], removedId?: number): CategoryNode[] {
  return flattenTree(categories.filter((category) => category.id !== removedId))
}

/** Leaves out everything below a category that is not expanded. */
export function expandedNodes(nodes: CategoryNode[], expandedIds: ReadonlySet<number>): CategoryNode[] {
  const shownIds = new Set<number>()
  return nodes.filter(({ category: { id, parentId } }) => {
    const isShown = parentId === null || (shownIds.has(parentId) && expandedIds.has(parentId))
    if (isShown) shownIds.add(id)
    return isShown
  })
}

/** The category itself and everything above it. */
export function idsUpFrom(categories: Category[], id: number | null): number[] {
  const category = categories.find((candidate) => candidate.id === id)
  return category ? [category.id, ...idsUpFrom(categories, category.parentId)] : []
}
