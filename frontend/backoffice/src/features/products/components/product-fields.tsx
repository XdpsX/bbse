import { lazy, Suspense, useState } from 'react'
import { Controller, type UseFormReturn } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { FormField } from '@/components/form-field'
import { PageBlock } from '@/components/layout/page'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { slugify } from '@/lib/slugify'
import type { ProductDetails } from '../types/product'
import { SlugInput } from './slug-input'

// The editor is large, so pages without it do not load it.
const RichTextEditor = lazy(() => import('@/components/rich-text-editor'))

type Props = {
  form: UseFormReturn<ProductDetails>
  /** A new product's slug follows its name. An existing one changes only on request. */
  isNew: boolean
}

export function ProductFields({ form, isNew }: Props) {
  const { t } = useTranslation()
  const [isSlugLocked, setIsSlugLocked] = useState(true)
  const { control, register, getValues, setValue, formState } = form
  const { errors, isSubmitted } = formState

  const notBlank = (value: string) => value.trim() !== '' || t('validation.NOT_BLANK')
  const maxLength = (max: number) => ({ value: max, message: t('validation.SIZE', { max }) })

  function generateSlug() {
    setValue('slug', slugify(getValues('name')), { shouldDirty: true, shouldValidate: isSubmitted })
  }

  function changeSlugLock(locked: boolean) {
    setIsSlugLocked(locked)
    if (locked && isNew) generateSlug()
  }

  return (
    <>
      <PageBlock>
        <div className="grid gap-5">
          <div className="grid items-start gap-5 md:grid-cols-2">
            <FormField label={t('product.name')} required error={errors.name?.message}>
              <Input
                autoFocus={isNew}
                {...register('name', {
                  validate: notBlank,
                  maxLength: maxLength(255),
                  onChange: () => {
                    if (isNew && isSlugLocked) generateSlug()
                  },
                })}
              />
            </FormField>
            <FormField label={t('product.slug')} required error={errors.slug?.message}>
              <SlugInput
                isLocked={isSlugLocked}
                onLockedChange={changeSlugLock}
                onRegenerate={isNew ? undefined : generateSlug}
                {...register('slug', {
                  validate: notBlank,
                  maxLength: maxLength(255),
                  pattern: { value: /^[a-z0-9]+(-[a-z0-9]+)*$/, message: t('validation.PATTERN') },
                })}
              />
            </FormField>
          </div>
          <Suspense fallback={<div className="h-64" />}>
            <Controller
              control={control}
              name="description"
              render={({ field }) => (
                <FormField label={t('product.description')} error={errors.description?.message}>
                  <RichTextEditor
                    label={t('product.description')}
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
      <PageBlock title={t('form.seo')} description={t('form.seoHint')}>
        <div className="grid gap-5">
          <FormField label={t('product.seoTitle')} error={errors.seoTitle?.message}>
            <Input {...register('seoTitle', { maxLength: maxLength(255) })} />
          </FormField>
          <FormField label={t('product.seoDescription')} error={errors.seoDescription?.message}>
            <Textarea {...register('seoDescription', { maxLength: maxLength(500) })} />
          </FormField>
        </div>
      </PageBlock>
    </>
  )
}
