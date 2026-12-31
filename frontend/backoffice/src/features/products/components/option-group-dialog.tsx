import { PlusIcon } from 'lucide-react'
import { useState, type ReactElement } from 'react'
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
import { MAX_OPTION_GROUPS, canAddOptionGroup } from '../utils/option-groups'
import { OptionGroupForm } from './option-group-form'

/** Shows nothing when the product cannot have another group. */
export function OptionGroupDialog({ product, trigger }: { product: Product; trigger?: ReactElement }) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)

  if (!canAddOptionGroup(product)) return null
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {trigger ? (
        <DialogTrigger render={trigger} />
      ) : (
        <DialogTrigger render={<Button variant="outline" size="sm" />}>
          <PlusIcon />
          {t('options.add')}
        </DialogTrigger>
      )}
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{t('options.add')}</DialogTitle>
          <DialogDescription>{t('options.hint', { max: MAX_OPTION_GROUPS })}</DialogDescription>
        </DialogHeader>
        <OptionGroupForm productId={product.id} onSaved={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  )
}
