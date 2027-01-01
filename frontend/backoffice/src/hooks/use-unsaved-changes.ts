import { createContext, useContext, useEffect } from 'react'

/** Every form that currently has something to lose. */
export const UnsavedChangesContext = createContext(new Set<symbol>())

/** While this is true, leaving the page asks first. */
export function useUnsavedChanges(hasChanges: boolean) {
  const sources = useContext(UnsavedChangesContext)
  useEffect(() => {
    if (!hasChanges) return
    const source = Symbol()
    sources.add(source)
    return () => {
      sources.delete(source)
    }
  }, [sources, hasChanges])
}

/** For navigating right after saving or deleting, when the form still counts as changed. */
export const LEAVE_WITHOUT_ASKING = { leaveWithoutAsking: true }
