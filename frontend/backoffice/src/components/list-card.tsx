import { RefreshCwIcon, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { ErrorAlert } from '@/components/error-alert'
import { Pagination } from '@/components/pagination'
import { SearchInput } from '@/components/search-input'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import type { ListParams } from '@/hooks/use-list-params'
import type { Page } from '@/types/api'

type Props<T> = {
  params: ListParams
  query: { data?: Page<T>; error: unknown; refetch: () => unknown; isFetching: boolean }
  /** Selects shown before the search box. */
  filters?: ReactNode
  searchLabel: string
  emptyIcon: LucideIcon
  emptyText: string
  /** Shown when there is nothing to list at all, for example a create button. */
  emptyAction?: ReactNode
  /** False for a list that is always shown whole. */
  hasPages?: boolean
  children: (items: T[]) => ReactNode
}

/** A searchable list: toolbar on top, table in the middle, pages at the bottom. */
export function ListCard<T>({
  params,
  query,
  filters,
  searchLabel,
  emptyIcon,
  emptyText,
  emptyAction,
  hasPages = true,
  children,
}: Props<T>) {
  const { t } = useTranslation()
  const { data, error, refetch, isFetching } = query
  return (
    <Card className="gap-0 py-0">
      <div className="flex flex-wrap items-center justify-end gap-2 border-b p-3">
        {filters}
        <SearchInput value={params.search} label={searchLabel} onSearch={params.setSearch} />
        <Button
          variant="outline"
          size="icon"
          title={t('list.refresh')}
          aria-label={t('list.refresh')}
          disabled={isFetching}
          onClick={() => refetch()}
        >
          <RefreshCwIcon />
        </Button>
      </div>
      {error ? (
        <div className="p-3">
          <ErrorAlert error={error} onRetry={refetch} />
        </div>
      ) : !data ? (
        <p className="p-6 text-center text-muted-foreground">{t('app.loading')}</p>
      ) : (
        <>
          {data.items.length > 0 ? (
            children(data.items)
          ) : params.search || params.isFiltered ? (
            <Empty
              icon={emptyIcon}
              text={params.isFiltered ? t('list.noMatchFilter') : t('list.noMatch', { search: params.search })}
            >
              <Button variant="outline" size="sm" onClick={params.clear}>
                {t('list.clearSearch')}
              </Button>
            </Empty>
          ) : (
            <Empty icon={emptyIcon} text={emptyText}>
              {emptyAction}
            </Empty>
          )}
          {hasPages && (
            <div className="border-t p-3">
              <Pagination
                page={params.page}
                size={params.size}
                totalItems={data.totalItems}
                totalPages={data.totalPages}
                onPageChange={params.setPage}
                onSizeChange={params.setSize}
              />
            </div>
          )}
        </>
      )}
    </Card>
  )
}

function Empty({ icon: Icon, text, children }: { icon: LucideIcon; text: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-14 text-center">
      <Icon className="size-10 text-muted-foreground" />
      <p className="text-muted-foreground">{text}</p>
      {children}
    </div>
  )
}
