import { Controller, FormProvider, type UseFormReturn } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { FormField } from '@/components/form-field'
import { PageBlock } from '@/components/layout/page'
import { LazyRichTextEditor } from '@/components/lazy-rich-text-editor'
import { NameSlugFields } from '@/components/name-slug-fields'
import { SeoFields } from '@/components/seo-fields'
import type { ProductDetails } from '../types/product'

export function ProductFields({ form, isNew }: { form: UseFormReturn<ProductDetails>; isNew: boolean }) {
  const { t } = useTranslation()
  return (
    <FormProvider {...form}>
      <PageBlock>
        <div className="grid gap-5">
          <NameSlugFields isNew={isNew} />
          <Controller
            control={form.control}
            name="description"
            render={({ field, fieldState }) => (
              <FormField label={t('fields.description')} error={fieldState.error?.message}>
                <LazyRichTextEditor
                  label={t('fields.description')}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                />
              </FormField>
            )}
          />
        </div>
      </PageBlock>
      <SeoFields hint={t('form.seoHint')} />
    </FormProvider>
  )
}
