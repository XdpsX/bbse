import { PackageIcon, PlusIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Page } from '@/components/layout/page'
import { ListCard } from '@/components/list-card'
import { buttonVariants } from '@/components/ui/button'
import { useListParams } from '@/hooks/use-list-params'
import { ProductFilters } from '../components/product-filters'
import { ProductTable } from '../components/product-table'
import { useProducts } from '../hooks/use-products'

/** Named like the parameters of the API. */
const FILTERS = ['status', 'categoryId', 'brandId']

export function ProductListPage() {
  const { t } = useTranslation()
  const params = useListParams(FILTERS)
  const query = useProducts({
    search: params.search,
    page: params.page - 1,
    size: params.size,
    filters: params.filters,
  })

  return (
    <Page
      title={t('app.products')}
      actions={
        <Link to="/products/new" className={buttonVariants()}>
          <PlusIcon />
          {t('list.new')}
        </Link>
      }
    >
      <ListCard
        params={params}
        query={query}
        filters={<ProductFilters params={params} />}
        searchLabel={t('list.search')}
        emptyIcon={PackageIcon}
        emptyText={t('list.empty')}
        emptyAction={
          <Link to="/products/new" className={buttonVariants({ size: 'sm' })}>
            <PlusIcon />
            {t('list.createFirst')}
          </Link>
        }
      >
        {(products) => <ProductTable products={products} />}
      </ListCard>
    </Page>
  )
}
