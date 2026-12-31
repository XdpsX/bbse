import { FormProvider, type UseFormReturn } from 'react-hook-form'
import { PageBlock } from '@/components/layout/page'
import { NameSlugFields } from '@/components/name-slug-fields'
import type { BrandDetails } from '../types/brand'

export function BrandFields({ form, isNew }: { form: UseFormReturn<BrandDetails>; isNew: boolean }) {
  return (
    <FormProvider {...form}>
      <PageBlock>
        <NameSlugFields isNew={isNew} />
      </PageBlock>
    </FormProvider>
  )
}
