import { useSearchParams } from 'react-router'
import { PAGE_SIZES } from '@/lib/page-sizes'

const DEFAULT_SIZE = 20

type Values = { search: string; page: number; size: number; filters: Record<string, string> }

/**
 * Keeps the search text, the filters and the page of a list in the address, so reloading or going back keeps them.
 * Pages start at 1 here and in the address, and at 0 in the API. A filter that is not set is an empty text.
 */
export function useListParams(filterNames: readonly string[] = []) {
  const [params, setParams] = useSearchParams()
  const requestedSize = Number(params.get('size'))
  const values: Values = {
    search: params.get('search') ?? '',
    page: Math.max(1, Math.trunc(Number(params.get('page'))) || 1),
    size: PAGE_SIZES.includes(requestedSize) ? requestedSize : DEFAULT_SIZE,
    filters: Object.fromEntries(filterNames.map((name) => [name, params.get(name) ?? ''])),
  }

  function update(changes: Partial<Values>, options?: { replace: boolean }) {
    // Anything but turning the page starts again at the first page.
    const next = { ...values, page: 1, ...changes }
    setParams(
      {
        ...(next.search && { search: next.search }),
        ...Object.fromEntries(Object.entries(next.filters).filter(([, value]) => value !== '')),
        ...(next.page > 1 && { page: String(next.page) }),
        ...(next.size !== DEFAULT_SIZE && { size: String(next.size) }),
      },
      options,
    )
  }

  return {
    ...values,
    isFiltered: Object.values(values.filters).some((value) => value !== ''),
    setPage: (page: number) => update({ page }),
    setSearch: (search: string) => update({ search }, { replace: true }),
    setSize: (size: number) => update({ size }),
    setFilter: (name: string, value: string) => update({ filters: { ...values.filters, [name]: value } }),
    clear: () => update({ search: '', filters: {} }),
  }
}

export type ListParams = ReturnType<typeof useListParams>
