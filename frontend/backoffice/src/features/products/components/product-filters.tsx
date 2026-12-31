import { useTranslation } from 'react-i18next'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { BrandSelect } from '@/features/brands'
import { CategorySelect } from '@/features/categories'
import type { ListParams } from '@/hooks/use-list-params'
import { PRODUCT_STATUSES } from '../types/product'

export function ProductFilters({ params }: { params: ListParams }) {
  const { t } = useTranslation()
  const { filters, setFilter } = params
  const idOf = (name: string) => (filters[name] ? Number(filters[name]) : null)
  return (
    <>
      <NativeSelect
        aria-label={t('list.status')}
        value={filters.status}
        onChange={(event) => setFilter('status', event.target.value)}
      >
        <NativeSelectOption value="">{t('list.anyStatus')}</NativeSelectOption>
        {PRODUCT_STATUSES.map((status) => (
          <NativeSelectOption key={status} value={status}>
            {t(`status.${status}`)}
          </NativeSelectOption>
        ))}
      </NativeSelect>
      <CategorySelect
        className="max-w-52"
        aria-label={t('fields.category')}
        emptyLabel={t('list.anyCategory')}
        value={idOf('categoryId')}
        onChange={(id) => setFilter('categoryId', id === null ? '' : String(id))}
      />
      <BrandSelect
        className="max-w-52"
        aria-label={t('fields.brand')}
        emptyLabel={t('list.anyBrand')}
        value={idOf('brandId')}
        onChange={(id) => setFilter('brandId', id === null ? '' : String(id))}
      />
    </>
  )
}
