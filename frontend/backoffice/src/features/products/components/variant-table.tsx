import { PencilIcon, Trash2Icon } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ConfirmDeleteDialog } from '@/components/confirm-delete-dialog'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatVnd } from '@/lib/format'
import { useDeleteVariant } from '../hooks/use-products'
import type { Product, Variant } from '../types/product'
import { variantName } from '../utils/combinations'
import { VariantEditDialog } from './variant-edit-dialog'

type Props = {
  product: Product
  /** Adds a column for each option group, and buttons to edit and delete each variant. */
  isEditable?: boolean
}

export function VariantTable({ product, isEditable = false }: Props) {
  const { t } = useTranslation()
  const { optionGroups, variants } = product
  const shownGroups = isEditable ? optionGroups : []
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
          {isEditable && (
            <TableHead className="w-20">
              <span className="sr-only">{t('app.moreActions')}</span>
            </TableHead>
          )}
        </TableRow>
      </TableHeader>
      <TableBody>
        {variants.map((variant) => {
          const name = variantName(optionGroups, variant) || t('variants.default')
          return (
            <TableRow key={variant.id}>
              <TableCell className="font-medium">{name}</TableCell>
              <TableCell>{variant.sku}</TableCell>
              {shownGroups.map((group) => (
                <TableCell key={group.id}>
                  {group.options.find((option) => variant.optionIds.includes(option.id))?.name}
                </TableCell>
              ))}
              <TableCell className="text-right tabular-nums">{formatVnd(variant.priceVnd)}</TableCell>
              {isEditable && (
                <TableCell>
                  <VariantActions productId={product.id} variant={variant} name={name} />
                </TableCell>
              )}
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}

function VariantActions({ productId, variant, name }: { productId: number; variant: Variant; name: string }) {
  const { t } = useTranslation()
  const deleteVariant = useDeleteVariant(productId)
  const [open, setOpen] = useState<'edit' | 'delete' | null>(null)
  return (
    <div className="flex justify-end gap-1">
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={t('app.editItem', { name })}
        title={t('app.editItem', { name })}
        onClick={() => setOpen('edit')}
      >
        <PencilIcon />
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={t('app.deleteItem', { name })}
        title={t('app.deleteItem', { name })}
        onClick={() => setOpen('delete')}
      >
        <Trash2Icon />
      </Button>
      {open === 'edit' && (
        <VariantEditDialog productId={productId} variant={variant} name={name} onClose={() => setOpen(null)} />
      )}
      <ConfirmDeleteDialog
        open={open === 'delete'}
        onOpenChange={() => setOpen(null)}
        name={`${name} (${variant.sku})`}
        onDelete={() => deleteVariant.mutateAsync(variant.id)}
      />
    </div>
  )
}
