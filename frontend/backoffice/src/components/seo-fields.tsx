import { useFormContext } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { FormField } from '@/components/form-field'
import { PageBlock } from '@/components/layout/page'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useFieldRules } from '@/hooks/use-field-rules'

/** The search engine texts of the form around them. */
export function SeoFields({ hint }: { hint: string }) {
  const { t } = useTranslation()
  const { maxLength } = useFieldRules()
  const { register, formState } = useFormContext<{ seoTitle: string; seoDescription: string }>()
  const { errors } = formState
  return (
    <PageBlock title={t('form.seo')} description={hint}>
      <div className="grid gap-5">
        <FormField label={t('fields.seoTitle')} error={errors.seoTitle?.message}>
          <Input {...register('seoTitle', { maxLength: maxLength(255) })} />
        </FormField>
        <FormField label={t('fields.seoDescription')} error={errors.seoDescription?.message}>
          <Textarea {...register('seoDescription', { maxLength: maxLength(500) })} />
        </FormField>
      </div>
    </PageBlock>
  )
}
