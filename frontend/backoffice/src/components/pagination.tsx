import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { PAGE_SIZES } from '@/lib/page-sizes'

type Props = {
  /** Starts at 1. */
  page: number
  size: number
  totalItems: number
  totalPages: number
  onPageChange: (page: number) => void
  onSizeChange: (size: number) => void
}

export function Pagination({ page, size, totalItems, totalPages, onPageChange, onSizeChange }: Props) {
  const { t } = useTranslation()
  const start = Math.min((page - 1) * size + 1, totalItems)
  const end = Math.min(page * size, totalItems)
  return (
    <nav aria-label={t('pagination.label')} className="flex flex-wrap items-center justify-between gap-3 text-sm">
      <span className="text-muted-foreground">{t('pagination.range', { start, end, total: totalItems })}</span>
      <div className="flex items-center gap-2">
        <span className="hidden sm:inline">{t('pagination.size')}</span>
        <NativeSelect
          size="sm"
          aria-label={t('pagination.size')}
          value={size}
          onChange={(event) => onSizeChange(Number(event.target.value))}
        >
          {PAGE_SIZES.map((option) => (
            <NativeSelectOption key={option} value={option}>
              {option}
            </NativeSelectOption>
          ))}
        </NativeSelect>
        <Button
          variant="outline"
          size="icon-sm"
          aria-label={t('pagination.previous')}
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeftIcon />
        </Button>
        <Button
          variant="outline"
          size="icon-sm"
          aria-label={t('pagination.next')}
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          <ChevronRightIcon />
        </Button>
      </div>
    </nav>
  )
}
