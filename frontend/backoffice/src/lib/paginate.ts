import type { Page } from '@/types/api'

/** Cuts one page out of a list the API returns whole. Pages start at 0, like those of the API. */
export function paginate<T>(items: T[], page: number, size: number): Page<T> {
  return {
    items: items.slice(page * size, (page + 1) * size),
    page,
    size,
    totalItems: items.length,
    totalPages: Math.ceil(items.length / size),
  }
}
