import { lazy, Suspense } from 'react'
import { Controller, FormProvider, type UseFormReturn } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { FormField } from '@/components/form-field'
import { PageBlock } from '@/components/layout/page'
import { NameSlugFields } from '@/components/name-slug-fields'
import { SeoFields } from '@/components/seo-fields'
import type { ProductDetails } from '../types/product'

// The editor is large, so pages without it do not load it.
const RichTextEditor = lazy(() => import('@/components/rich-text-editor'))

export function ProductFields({ form, isNew }: { form: UseFormReturn<ProductDetails>; isNew: boolean }) {
  const { t } = useTranslation()
  return (
    <FormProvider {...form}>
      <PageBlock>
        <div className="grid gap-5">
          <NameSlugFields isNew={isNew} />
          <Suspense fallback={<div className="h-64" />}>
            <Controller
              control={form.control}
              name="description"
              render={({ field, fieldState }) => (
                <FormField label={t('fields.description')} error={fieldState.error?.message}>
                  <RichTextEditor
                    label={t('fields.description')}
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                  />
                </FormField>
              )}
            />
          </Suspense>
        </div>
      </PageBlock>
      <SeoFields hint={t('form.seoHint')} />
    </FormProvider>
  )
}
