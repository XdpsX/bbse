import { useState } from 'react'
import { useFormContext } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { FormField } from '@/components/form-field'
import { SlugInput } from '@/components/slug-input'
import { Input } from '@/components/ui/input'
import { useFieldRules } from '@/hooks/use-field-rules'
import { slugify } from '@/lib/slugify'

type Props = {
  /** The slug of something new follows its name. An existing one changes only on request. */
  isNew: boolean
}

/** The name and slug inputs of the form around them. */
export function NameSlugFields({ isNew }: Props) {
  const { t } = useTranslation()
  const { notBlank, maxLength } = useFieldRules()
  const [isSlugLocked, setIsSlugLocked] = useState(true)
  const { register, getValues, setValue, formState } = useFormContext<{ name: string; slug: string }>()
  const { errors, isSubmitted } = formState

  function generateSlug() {
    setValue('slug', slugify(getValues('name')), { shouldDirty: true, shouldValidate: isSubmitted })
  }

  function changeSlugLock(locked: boolean) {
    setIsSlugLocked(locked)
    if (locked && isNew) generateSlug()
  }

  return (
    <div className="grid items-start gap-5 md:grid-cols-2">
      <FormField label={t('fields.name')} required error={errors.name?.message}>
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
      <FormField label={t('fields.slug')} required error={errors.slug?.message}>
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
  )
}
