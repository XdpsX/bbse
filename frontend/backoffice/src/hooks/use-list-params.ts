import { useSearchParams } from 'react-router'
import { PAGE_SIZES } from '@/lib/page-sizes'

const DEFAULT_SIZE = 20

/**
 * Keeps the search text and the page of a list in the address, so reloading or going back keeps them.
 * Pages start at 1 here and in the address, and at 0 in the API.
 */
export function useListParams() {
  const [params, setParams] = useSearchParams()
  const search = params.get('search') ?? ''
  const page = Math.max(1, Math.trunc(Number(params.get('page'))) || 1)
  const requestedSize = Number(params.get('size'))
  const size = PAGE_SIZES.includes(requestedSize) ? requestedSize : DEFAULT_SIZE

  function update(next: { search: string; page: number; size: number }, options?: { replace: boolean }) {
    setParams(
      {
        ...(next.search && { search: next.search }),
        ...(next.page > 1 && { page: String(next.page) }),
        ...(next.size !== DEFAULT_SIZE && { size: String(next.size) }),
      },
      options,
    )
  }

  return {
    search,
    page,
    size,
    setPage: (newPage: number) => update({ search, page: newPage, size }),
    // Another search or page size starts again at the first page.
    setSearch: (text: string) => update({ search: text, page: 1, size }, { replace: true }),
    setSize: (newSize: number) => update({ search, page: 1, size: newSize }),
  }
}

export type ListParams = ReturnType<typeof useListParams>
