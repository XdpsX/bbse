const KEY = 'bbse.expandedCategories'

/** Which categories are open in the tree. Kept until the tab closes, so coming back shows the same tree. */
export function readExpandedIds(): Set<number> {
  try {
    return new Set(JSON.parse(sessionStorage.getItem(KEY) ?? '[]'))
  } catch {
    return new Set()
  }
}

export function writeExpandedIds(ids: ReadonlySet<number>) {
  sessionStorage.setItem(KEY, JSON.stringify([...ids]))
}
