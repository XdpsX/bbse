import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { errorMessage } from '@/i18n/errors'
import { useSetPublished } from '../hooks/use-products'
import type { Product } from '../types/product'

/** Saves at once, without waiting for the update button of the form next to it. */
export function PublishSwitch({ product }: { product: Product }) {
  const { t } = useTranslation()
  const id = useId()
  const setPublished = useSetPublished(product.id)

  async function change(published: boolean) {
    try {
      await setPublished.mutateAsync(published)
      toast.success(t(published ? 'detail.published' : 'detail.unpublished'))
    } catch (error) {
      toast.error(errorMessage(t, error))
    }
  }

  return (
    <div className="flex items-center gap-2">
      <Label htmlFor={id}>{t('status.PUBLISHED')}</Label>
      <Switch
        id={id}
        checked={product.status === 'PUBLISHED'}
        disabled={setPublished.isPending}
        onCheckedChange={change}
      />
    </div>
  )
}
