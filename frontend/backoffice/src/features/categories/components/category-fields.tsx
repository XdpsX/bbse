import { Controller, FormProvider, type UseFormReturn } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { FormField } from '@/components/form-field'
import { PageBlock } from '@/components/layout/page'
import { NameSlugFields } from '@/components/name-slug-fields'
import { SeoFields } from '@/components/seo-fields'
import type { CategoryDetails } from '../types/category'
import { CategorySelect } from './category-select'
import { VisibilityField } from './visibility-field'

type Props = {
  form: UseFormReturn<CategoryDetails>
  isNew: boolean
  /** A category cannot go below itself. */
  editedId?: number
}

export function CategoryFields({ form, isNew, editedId }: Props) {
  const { t } = useTranslation()
  return (
    <FormProvider {...form}>
      <PageBlock>
        <div className="grid gap-5">
          <NameSlugFields isNew={isNew} />
          <Controller
            control={form.control}
            name="parentId"
            render={({ field }) => (
              <FormField label={t('categories.parent')} hint={t('categories.parentHint')}>
                <CategorySelect
                  className="w-full md:max-w-md"
                  excludedId={editedId}
                  emptyLabel={t('categories.top')}
                  value={field.value}
                  onChange={field.onChange}
                />
              </FormField>
            )}
          />
          <VisibilityField control={form.control} />
        </div>
      </PageBlock>
      <SeoFields hint={t('categories.seoHint')} />
    </FormProvider>
  )
}
