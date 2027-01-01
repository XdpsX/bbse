import { FormProvider, type UseFormReturn } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { PageBlock } from '@/components/layout/page'
import { NameSlugFields } from '@/components/name-slug-fields'
import { SeoFields } from '@/components/seo-fields'
import type { BrandDetails } from '../types/brand'

export function BrandFields({ form, isNew }: { form: UseFormReturn<BrandDetails>; isNew: boolean }) {
  const { t } = useTranslation()
  return (
    <FormProvider {...form}>
      <PageBlock>
        <NameSlugFields isNew={isNew} />
      </PageBlock>
      <SeoFields hint={t('brands.seoHint')} />
    </FormProvider>
  )
}
