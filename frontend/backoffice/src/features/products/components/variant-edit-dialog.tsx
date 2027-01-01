import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { ErrorAlert } from '@/components/error-alert'
import { FormField } from '@/components/form-field'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { useFieldRules } from '@/hooks/use-field-rules'
import { useLoadLatest } from '@/hooks/use-load-latest'
import { ApiError } from '@/lib/api-client'
import { showServerErrors } from '@/lib/server-errors'
import { useProduct, useUpdateVariant } from '../hooks/use-products'
import type { Variant } from '../types/product'
import { PriceInput } from './price-input'

type Props = { productId: number; variant: Variant; name: string; onClose: () => void }

/** Changes the SKU and price of one variant. Rendered only while open, so it always starts with saved values. */
export function VariantEditDialog({ productId, variant, name, onClose }: Props) {
  const { t } = useTranslation()
  const { notBlank } = useFieldRules()
  const updateVariant = useUpdateVariant(productId, variant.id)
  const { refetch } = useProduct(String(productId))
  // The data can reload while the dialog is open, but the form still shows this version.
  const [version, setVersion] = useState(variant.version)
  const form = useForm({ defaultValues: toFields(variant) })
  const { control, register, formState, handleSubmit, setError } = form
  const { errors } = formState

  const loadLatest = useLoadLatest(refetch, ({ variants }) => {
    const latest = variants.find(({ id }) => id === variant.id)
    // Without it the row disappears, and this dialog with it.
    if (!latest) return
    form.reset(toFields(latest))
    setVersion(latest.version)
    updateVariant.reset()
  })

  async function submit({ sku, priceVnd }: { sku: string; priceVnd: string }) {
    try {
      await updateVariant.mutateAsync({ version, sku, priceVnd: Number(priceVnd) })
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
          {updateVariant.error && <ErrorAlert error={updateVariant.error} onLoadLatest={loadLatest} />}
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

function toFields({ sku, priceVnd }: Variant) {
  return { sku, priceVnd: String(priceVnd) }
}
