import { useTranslation } from 'react-i18next'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatVnd } from '@/lib/format'
import type { Product } from '../types/product'
import { variantName } from '../utils/combinations'

type Props = {
  product: Product
  /** Adds a column for each option group. */
  showOptions?: boolean
}

export function VariantTable({ product, showOptions = false }: Props) {
  const { t } = useTranslation()
  const { optionGroups, variants } = product
  const shownGroups = showOptions ? optionGroups : []
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t('variants.variant')}</TableHead>
          <TableHead>{t('variants.sku')}</TableHead>
          {shownGroups.map((group) => (
            <TableHead key={group.id}>{group.name}</TableHead>
          ))}
          <TableHead className="text-right">{t('variants.price')}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {variants.map((variant) => (
          <TableRow key={variant.id}>
            <TableCell className="font-medium">
              {variantName(optionGroups, variant) || t('variants.default')}
            </TableCell>
            <TableCell>{variant.sku}</TableCell>
            {shownGroups.map((group) => (
              <TableCell key={group.id}>
                {group.options.find((option) => variant.optionIds.includes(option.id))?.name}
              </TableCell>
            ))}
            <TableCell className="text-right tabular-nums">{formatVnd(variant.priceVnd)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
