import { PlusIcon } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import type { Product } from '../types/product'
import { missingCombinations } from '../utils/combinations'
import { VariantForm } from './variant-form'

/** Adds the combinations that are not sold yet. Shows nothing when there are none. */
export function MissingVariantsDialog({ product }: { product: Product }) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const missing = missingCombinations(product.optionGroups, product.variants)

  if (missing.length === 0) return null
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" size="sm" />}>
        <PlusIcon />
        {t('variants.addMissing')}
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100svh-2rem)] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{t('variants.addMissing')}</DialogTitle>
          <DialogDescription>{t('variants.missing', { count: missing.length })}</DialogDescription>
        </DialogHeader>
        <VariantForm product={product} combinations={missing} onSaved={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  )
}
