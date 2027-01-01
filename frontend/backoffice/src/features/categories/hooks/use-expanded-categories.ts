import { useState } from 'react'
import { readExpandedIds, writeExpandedIds } from '../utils/expanded-storage'

export function useExpandedCategories() {
  const [expandedIds, setExpandedIds] = useState<ReadonlySet<number>>(readExpandedIds)

  function change(ids: ReadonlySet<number>) {
    setExpandedIds(ids)
    writeExpandedIds(ids)
  }

  return {
    expandedIds,
    setExpandedIds: change,
    expand: (ids: number[]) => change(new Set([...expandedIds, ...ids])),
    toggle: (id: number) => {
      const ids = new Set(expandedIds)
      if (!ids.delete(id)) ids.add(id)
      change(ids)
    },
  }
}
