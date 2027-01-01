import type { Place } from '../types/category'
import type { CategoryNode } from './category-tree'

export type Drop = {
  depth: number
  parentId: number | null
  /** The sibling that will come right after. Null puts the category last. */
  beforeId: number | null
}

/**
 * Works out where a dragged category would land. Moving it up or down picks the row, and moving it sideways
 * picks how deep it goes, as far as the rows around it allow.
 */
export function findDrop(shown: CategoryNode[], activeId: number, overId: number, depthChange: number): Drop {
  const from = shown.findIndex(({ category }) => category.id === activeId)
  const to = shown.findIndex(({ category }) => category.id === overId)
  const active = shown[from]
  const rows = shown.toSpliced(from, 1).toSpliced(to, 0, active)
  const above = rows.slice(0, to)
  const below = rows.slice(to + 1)

  const deepest = above.length > 0 ? above[above.length - 1].depth + 1 : 0
  // Going higher than the next row would take that row away from its parent.
  const shallowest = below.length > 0 ? below[0].depth : 0
  const depth = Math.max(shallowest, Math.min(deepest, active.depth + depthChange))

  const parentId = depth === 0 ? null : above.findLast((row) => row.depth === depth - 1)!.category.id
  const next = below.find(({ category }) => category.parentId === parentId)
  return { depth, parentId, beforeId: next?.category.id ?? null }
}

/** Moves one category. Those below it follow, because they only name their parent. */
export function movePlace(places: Place[], id: number, { parentId, beforeId }: Omit<Drop, 'depth'>): Place[] {
  const others = places.filter((place) => place.id !== id)
  const index = beforeId === null ? others.length : others.findIndex((place) => place.id === beforeId)
  return others.toSpliced(index, 0, { id, parentId })
}
