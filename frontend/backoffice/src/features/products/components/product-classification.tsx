import { Controller, type UseFormReturn } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { FormField } from '@/components/form-field'
import { PageBlock } from '@/components/layout/page'
import { BrandSelect } from '@/features/brands'
import { CategorySelect } from '@/features/categories'
import type { ProductDetails } from '../types/product'

/** The category and brand, next to the main form but saved with it. */
export function ProductClassification({ form }: { form: UseFormReturn<ProductDetails> }) {
  const { t } = useTranslation()
  return (
    <PageBlock title={t('form.classification')}>
      <div className="grid gap-5">
        <Controller
          control={form.control}
          name="categoryId"
          render={({ field }) => (
            <FormField label={t('fields.category')}>
              <CategorySelect
                className="w-full"
                emptyLabel={t('fields.none')}
                value={field.value}
                onChange={field.onChange}
              />
            </FormField>
          )}
        />
        <Controller
          control={form.control}
          name="brandId"
          render={({ field }) => (
            <FormField label={t('fields.brand')}>
              <BrandSelect
                className="w-full"
                emptyLabel={t('fields.none')}
                value={field.value}
                onChange={field.onChange}
              />
            </FormField>
          )}
        />
      </div>
    </PageBlock>
  )
}
