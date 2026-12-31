import { useTranslation } from 'react-i18next'
import { RowLink } from '@/components/row-link'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatDateTime, formatVnd } from '@/lib/format'
import type { ProductSummary } from '../types/product'
import { ProductStatusBadge } from './product-status-badge'

export function ProductTable({ products }: { products: ProductSummary[] }) {
  const { t, i18n } = useTranslation()
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="pl-4">{t('fields.name')}</TableHead>
          <TableHead>{t('list.status')}</TableHead>
          <TableHead>{t('fields.category')}</TableHead>
          <TableHead>{t('fields.brand')}</TableHead>
          <TableHead className="text-right">{t('list.variants')}</TableHead>
          <TableHead className="text-right">{t('list.price')}</TableHead>
          <TableHead className="pr-4 pl-6">{t('list.updated')}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {products.map((product) => (
          <TableRow key={product.id}>
            <TableCell className="max-w-80 whitespace-normal wrap-anywhere">
              <RowLink to={`/products/${product.id}`}>{product.name}</RowLink>
            </TableCell>
            <TableCell>
              <ProductStatusBadge status={product.status} />
            </TableCell>
            <TableCell className="max-w-48 truncate">{product.categoryName}</TableCell>
            <TableCell className="max-w-48 truncate">{product.brandName}</TableCell>
            <TableCell className="text-right tabular-nums">{product.variantCount}</TableCell>
            <TableCell className="text-right tabular-nums">{priceRange(product) ?? t('list.noPrice')}</TableCell>
            <TableCell className="pr-4 pl-6">{formatDateTime(product.updatedAt, i18n.language)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

function priceRange({ minPriceVnd, maxPriceVnd }: ProductSummary): string | null {
  if (minPriceVnd === null || maxPriceVnd === null) {
    return null
  }
  return minPriceVnd === maxPriceVnd
    ? formatVnd(minPriceVnd)
    : `${formatVnd(minPriceVnd)} – ${formatVnd(maxPriceVnd)}`
}
