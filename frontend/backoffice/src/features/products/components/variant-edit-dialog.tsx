import { Controller, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { ErrorAlert } from '@/components/error-alert'
import { FormField } from '@/components/form-field'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { useFieldRules } from '@/hooks/use-field-rules'
import { ApiError } from '@/lib/api-client'
import { showServerErrors } from '@/lib/server-errors'
import { useUpdateVariant } from '../hooks/use-products'
import type { Variant } from '../types/product'
import { PriceInput } from './price-input'

type Props = { productId: number; variant: Variant; name: string; onClose: () => void }

/** Changes the SKU and price of one variant. Rendered only while open, so it always starts with saved values. */
export function VariantEditDialog({ productId, variant, name, onClose }: Props) {
  const { t } = useTranslation()
  const { notBlank } = useFieldRules()
  const updateVariant = useUpdateVariant(productId, variant.id)
  const form = useForm({ defaultValues: { sku: variant.sku, priceVnd: String(variant.priceVnd) } })
  const { control, register, formState, handleSubmit, setError } = form
  const { errors } = formState

  async function submit({ sku, priceVnd }: { sku: string; priceVnd: string }) {
    try {
      await updateVariant.mutateAsync({ sku, priceVnd: Number(priceVnd) })
      toast.success(t('variants.saved'))
      onClose()
    } catch (error) {
      showServerErrors(form, t, error)
      if (error instanceof ApiError && error.code === 'SKU_ALREADY_EXISTS') {
        setError('sku', { message: t('validation.takenSku') }, { shouldFocus: true })
      }
    }
  }

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="pr-6 leading-snug wrap-anywhere">{t('variants.editTitle', { name })}</DialogTitle>
        </DialogHeader>
        <form className="grid gap-5" onSubmit={handleSubmit(submit)} noValidate>
          {updateVariant.error && <ErrorAlert error={updateVariant.error} />}
          <FormField label={t('variants.sku')} required error={errors.sku?.message}>
            <Input maxLength={100} {...register('sku', { validate: notBlank })} />
          </FormField>
          <Controller
            control={control}
            name="priceVnd"
            rules={{ validate: notBlank }}
            render={({ field }) => (
              <FormField label={t('variants.price')} required error={errors.priceVnd?.message}>
                <PriceInput ref={field.ref} value={field.value} onChange={field.onChange} onBlur={field.onBlur} />
              </FormField>
            )}
          />
          <DialogFooter>
            <Button type="submit" disabled={updateVariant.isPending}>
              {t('app.save')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
