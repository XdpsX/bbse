import { PlusIcon, TagIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Page } from '@/components/layout/page'
import { ListCard } from '@/components/list-card'
import { RowLink } from '@/components/row-link'
import { buttonVariants } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useListParams } from '@/hooks/use-list-params'
import { formatDateTime } from '@/lib/format'
import { paginate } from '@/lib/paginate'
import { useBrands } from '../hooks/use-brands'
import type { Brand } from '../types/brand'

export function BrandListPage() {
  const { t } = useTranslation()
  const params = useListParams()
  const { data, error, refetch, isFetching } = useBrands()
  const found = data?.filter(({ name }) => name.toLowerCase().includes(params.search.toLowerCase()))

  return (
    <Page
      title={t('app.brands')}
      actions={
        <Link to="/brands/new" className={buttonVariants()}>
          <PlusIcon />
          {t('brands.new')}
        </Link>
      }
    >
      <ListCard
        params={params}
        query={{ data: found && paginate(found, params.page - 1, params.size), error, refetch, isFetching }}
        searchLabel={t('list.search')}
        emptyIcon={TagIcon}
        emptyText={t('brands.empty')}
      >
        {(brands) => <BrandTable brands={brands} />}
      </ListCard>
    </Page>
  )
}

function BrandTable({ brands }: { brands: Brand[] }) {
  const { t, i18n } = useTranslation()
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="pl-4">{t('fields.name')}</TableHead>
          <TableHead>{t('fields.slug')}</TableHead>
          <TableHead className="pr-4">{t('list.updated')}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {brands.map((brand) => (
          <TableRow key={brand.id}>
            <TableCell className="whitespace-normal wrap-anywhere">
              <RowLink to={`/brands/${brand.id}`}>{brand.name}</RowLink>
            </TableCell>
            <TableCell className="max-w-60 truncate">{brand.slug}</TableCell>
            <TableCell className="pr-4">{formatDateTime(brand.updatedAt, i18n.language)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
