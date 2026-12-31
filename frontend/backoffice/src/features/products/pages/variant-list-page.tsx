import { LayersIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Page } from '@/components/layout/page'
import { ListCard } from '@/components/list-card'
import { RowLink } from '@/components/row-link'
import { buttonVariants } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useListParams } from '@/hooks/use-list-params'
import { formatDateTime, formatVnd } from '@/lib/format'
import { ProductStatusBadge } from '../components/product-status-badge'
import { useVariants } from '../hooks/use-products'
import type { VariantSummary } from '../types/product'

/** Every variant of every product, to find one by its SKU without knowing the product. */
export function VariantListPage() {
  const { t } = useTranslation()
  const params = useListParams()
  const query = useVariants({ search: params.search, page: params.page - 1, size: params.size })

  return (
    <Page title={t('app.productVariants')}>
      <ListCard
        params={params}
        query={query}
        searchLabel={t('variants.search')}
        emptyIcon={LayersIcon}
        emptyText={t('variants.empty')}
        emptyAction={
          <Link to="/products" className={buttonVariants({ size: 'sm' })}>
            {t('variants.openProducts')}
          </Link>
        }
      >
        {(variants) => <VariantSummaryTable variants={variants} />}
      </ListCard>
    </Page>
  )
}

function VariantSummaryTable({ variants }: { variants: VariantSummary[] }) {
  const { t, i18n } = useTranslation()
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="pl-4">{t('variants.variant')}</TableHead>
          <TableHead className="pl-5">{t('variants.product')}</TableHead>
          <TableHead>{t('variants.sku')}</TableHead>
          <TableHead className="text-right">{t('variants.price')}</TableHead>
          <TableHead className="pl-6">{t('list.status')}</TableHead>
          <TableHead className="pr-4">{t('list.updated')}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {variants.map((variant) => (
          <TableRow key={variant.id}>
            <TableCell className="whitespace-normal">
              <RowLink to={`/products/${variant.productId}/variants`}>
                {variant.optionNames.join(' / ') || t('variants.default')}
              </RowLink>
            </TableCell>
            <TableCell className="max-w-80 whitespace-normal wrap-anywhere">
              <RowLink to={`/products/${variant.productId}`}>{variant.productName}</RowLink>
            </TableCell>
            <TableCell>{variant.sku}</TableCell>
            <TableCell className="text-right tabular-nums">{formatVnd(variant.priceVnd)}</TableCell>
            <TableCell className="pl-6">
              <ProductStatusBadge status={variant.productStatus} />
            </TableCell>
            <TableCell className="pr-4">{formatDateTime(variant.updatedAt, i18n.language)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
